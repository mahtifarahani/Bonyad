import type { PreviewReport, RouteReport } from '../../shared/protocol.ts'
import type { PreviewView } from './report.ts'
import type { Browser, Page } from 'playwright'

import { chromium, errors } from 'playwright'

import { inspectLayoutGeometry } from '../../preview/layout-geometry.ts'
import {
  emptyDefaultIssue,
  inspectPreviewContent,
  sparseRecordIssue,
  tableLayoutIssues,
} from '../../preview/page-health.ts'
import { LAYOUT_PREFIX } from '../lint/provenance.ts'
import { cleanError } from './error-text.ts'
import { guessRoute, hasParams, resolveRoute, routeKey } from './routes.ts'

type ReportWithView = PreviewReport & { view?: PreviewView }
const SWEEP_TIMEOUT_MS = 45_000
const MAX_SWEPT_ROUTES = 8

let browserPromise: Promise<Browser> | undefined
function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = chromium
      .launch(
        process.env.SKETCH_BROWSER_EXECUTABLE
          ? { executablePath: process.env.SKETCH_BROWSER_EXECUTABLE }
          : { channel: process.env.SKETCH_BROWSER_CHANNEL ?? 'chrome' },
      )
      .catch((error) => {
        browserPromise = undefined
        throw error
      })
  }
  return browserPromise
}

export async function closeBrowser(): Promise<void> {
  const pending = browserPromise
  browserPromise = undefined
  if (pending) await (await pending).close()
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

// Resolves once two animation frames in a row see no loading marker, pending Suspense, short
// timer or fetch; `ceiling` bounds the wait for a page that never goes quiet.
async function settle(page: Page, ceiling: number) {
  await page
    .evaluate(
      (limit) =>
        new Promise<void>((resolve) => {
          const busy = (window as Window & { __sketchBusy?: () => boolean })
            .__sketchBusy
          let calm = 0
          const stop = setTimeout(resolve, limit)
          const frame = () => {
            calm = busy?.() ? 0 : calm + 1
            if (calm < 2) return requestAnimationFrame(frame)
            clearTimeout(stop)
            resolve()
          }
          requestAnimationFrame(frame)
        }),
      ceiling,
    )
    // A reload mid-settle destroys the context; the snapshot below sees the new page.
    .catch(() => sleep(ceiling))
}

// React's development DevTools commit hook exposes pending nested Suspense boundaries.
// A route-level Ready effect alone also fires when a demo commits only its own fallback.
function observeSuspense(ceiling: number) {
  type Fiber = {
    tag: number
    memoizedState: unknown
    child: Fiber | null
    sibling: Fiber | null
  }
  const roots = new Map<object, Fiber>()
  const state = { pending: false }
  // Short timers and fetches in flight are work the page has not finished: a render error can
  // still come out of them. Timers at or past the settle ceiling cannot end it earlier anyway.
  const timers = new Set<number>()
  let fetches = 0
  const nativeSet = window.setTimeout.bind(window)
  const nativeClear = window.clearTimeout.bind(window)
  const nativeFetch = window.fetch.bind(window)
  window.setTimeout = ((
    handler: TimerHandler,
    delay?: number,
    ...args: unknown[]
  ) => {
    if (typeof handler !== 'function' || Number(delay ?? 0) >= ceiling)
      return nativeSet(handler, delay, ...args)
    const id: number = nativeSet(
      (...rest: unknown[]) => {
        timers.delete(id)
        handler(...rest)
      },
      delay,
      ...args,
    )
    timers.add(id)
    return id
  }) as typeof setTimeout
  window.clearTimeout = (id?: Parameters<typeof clearTimeout>[0]) => {
    timers.delete(Number(id))
    nativeClear(id)
  }
  window.fetch = (async (...args: Parameters<typeof fetch>) => {
    fetches++
    try {
      return await nativeFetch(...args)
    } finally {
      fetches--
    }
  }) as typeof fetch
  const renderers = new Map<number, unknown>()
  Object.assign(window, {
    __sketchBusy: () =>
      timers.size > 0 ||
      fetches > 0 ||
      state.pending ||
      !!document.querySelector('[data-sketch-loading]'),
    __sketchSuspense: state,
    __REACT_DEVTOOLS_GLOBAL_HOOK__: {
      supportsFiber: true,
      renderers,
      inject: (renderer: unknown) => {
        const id = renderers.size + 1
        renderers.set(id, renderer)
        return id
      },
      onCommitFiberUnmount: () => {},
      onCommitFiberRoot: (_id: number, root: { current: Fiber }) => {
        roots.set(root, root.current)
        const pending = (fiber: Fiber | null): boolean => {
          if (!fiber) return false
          if (fiber.tag === 13 && fiber.memoizedState !== null) return true
          return pending(fiber.child) || pending(fiber.sibling)
        }
        state.pending = [...roots.values()].some(pending)
      },
    },
  })
}

async function snapshot(page: Page, session: string | undefined) {
  return page.evaluate((sessionId) => {
    const overlays = Array.from(
      document.querySelectorAll('vite-error-overlay'),
    ).flatMap((overlay) => {
      const err = (
        overlay as HTMLElement & { err?: { id?: string; file?: string } }
      ).err
      const message =
        overlay.shadowRoot?.querySelector('.message')?.textContent?.trim() ||
        overlay.shadowRoot?.textContent?.trim() ||
        'Vite build error'
      const source =
        `${err?.id ?? ''} ${err?.file ?? ''} ${message}`.replaceAll('\\', '/')
      const demos = [...source.matchAll(/\bdemos\/([^/\s]+)\//g)].map(
        (match) => match[1],
      )
      if (sessionId && demos.length && !demos.includes(sessionId)) return []
      return [message]
    })
    const runtime = Array.from(
      document.querySelectorAll('[data-sketch-error]'),
      (node) => node.textContent?.trim() || 'Preview runtime error',
    )
    const pending = (
      window as Window & { __sketchSuspense?: { pending: boolean } }
    ).__sketchSuspense?.pending
    return {
      overlays,
      runtime,
      empty: !!document.querySelector('[data-sketch-empty]'),
      ready:
        !!document.querySelector('[data-sketch-ready]') &&
        !pending &&
        !document.querySelector('[data-sketch-loading]') &&
        (!document.querySelector('[data-mini-panel]') ||
          !!document.querySelector('[data-sketch-panel-ready]')),
    }
  }, session)
}

interface Probe {
  page: Page
  session?: string
  view?: boolean
  bounded: <R>(work: () => Promise<R>) => Promise<R>
  remaining: () => number
  settleMs: number
}
interface Inspected {
  design: string[]
  path: string
  key: string
  leaves: string[]
  blank: boolean
}
interface RouteResult {
  key: string
  path: string
  title?: string
  report: ReportWithView
  design: string[]
  clean: boolean
  note?: string
}

const BLANK =
  'Blank preview: the page content area has no visible text, table or form.'
const unique = <T>(items: T[]) => [...new Set(items)]

async function goRoute(page: Page, session: string | undefined, route: string) {
  if (!session || !route.startsWith('/') || route.startsWith('//'))
    throw new Error('Preview route must be a local panel path')
  await page.evaluate((path) => {
    history.pushState({ ...history.state, key: 'route-check' }, '', path)
    dispatchEvent(new PopStateEvent('popstate', { state: history.state }))
  }, `/demo/${session}${route}`)
}

// The panel publishes the routes that render a page; see mini-panel.tsx.
const readLeaves = async (page: Page): Promise<string[]> => {
  const leaves = await page.evaluate(
    () => (window as { __sketchRoutes?: string[] }).__sketchRoutes ?? [],
  )
  return Array.isArray(leaves) ? leaves : []
}

// Measures the page as it stands now into `report`, whose error lists the caller has already filled.
async function inspectRoute(
  ctx: Probe,
  report: ReportWithView,
): Promise<Inspected> {
  const { page, bounded, remaining } = ctx
  const health = await bounded(() => page.evaluate(inspectPreviewContent))
  if (health.blank) report.runtimeErrors.push(BLANK)
  const design = [...health.frameIssues]
  if (ctx.view) {
    // A portaled modal can hide the panel from the accessibility tree.
    const dialog = page
      .getByRole('dialog')
      .or(page.getByRole('alertdialog'))
      .last()
    const hasDialog = (await bounded(() => dialog.count())) > 0
    const content = hasDialog
      ? dialog
      : page
          .locator('[data-mini-panel] main, body:not(:has([data-mini-panel]))')
          .first()
    await bounded(() =>
      content.evaluate((root) => {
        for (const button of root.querySelectorAll('button')) {
          if (
            button.textContent?.trim() ||
            button.getAttribute('aria-label') ||
            button.hasAttribute('aria-labelledby')
          )
            continue
          const icon = button
            .querySelector('[data-testid]')
            ?.getAttribute('data-testid')
          if (icon) button.setAttribute('aria-label', icon)
        }
      }),
    )
    const tables = health.tables.map((table) => table.view)
    const aria = await bounded(() =>
      content.ariaSnapshot({ timeout: remaining() }),
    )
    report.view = {
      snapshot: compactView(aria, hasDialog ? [] : tables),
      tables,
    }
  }
  report.firstScreen = health.firstScreen
  const leaves = await bounded(() => readLeaves(page))
  const path = health.firstScreen.path.replace(/^\/demo\/[^/]+/, '') || '/'
  const key = routeKey(leaves, path)
  if (leaves.length) {
    report.route = path
    report.unchecked = leaves.filter((pattern) => pattern !== key)
  }
  report.tables = health.tables.map(({ rows, columns }) => ({ rows, columns }))
  report.info = [
    `tables: ${health.tables.length}${health.tables.map((table) => ` (rows: ${table.rows}, columns: ${table.columns})`).join(',')}; charts: ${health.charts}; forms: ${health.forms}; empty states: ${health.emptyStates}`,
    `First screen at 1440×900: document ${health.firstScreen.documentHeight}px, viewport ${health.firstScreen.viewportHeight}px; vertical scroll: ${health.firstScreen.verticalScroll}.`,
  ]
  for (const table of health.tables) {
    const layout = tableLayoutIssues(table)
    design.push(...layout.errors)
    report.info.push(...layout.info)
  }
  const empty =
    hasParams(key) || !health.surfaces
      ? undefined
      : emptyDefaultIssue(health.surfaces)
  if (empty) design.push(empty)
  // The record itself, not its tabs: a tab may be short.
  const sparse = /\$\w+\/?$/.test(key ?? '') && sparseRecordIssue(health)
  if (sparse) design.push(sparse)
  const { findings } = await bounded(() => page.evaluate(inspectLayoutGeometry))
  for (const { severity, message } of findings)
    if (severity === 'error') design.push(LAYOUT_PREFIX + message)
    else report.info.push(message)
  report.runtimeErrors.push(...design)
  report.ok =
    !report.empty &&
    !report.buildErrors.length &&
    !report.runtimeErrors.length &&
    !report.consoleErrors.length
  return { design, path, key, leaves, blank: health.blank }
}

const routeErrors = (r: PreviewReport) =>
  unique(
    [...r.buildErrors, ...r.runtimeErrors, ...r.consoleErrors].map(cleanError),
  ).filter(Boolean)

// Visits every other leaf route in the page that is already loaded; each gets its own report.
async function collectRoutes(
  ctx: Probe & { landing: Inspected },
  main: ReportWithView,
) {
  const { page, session, bounded, remaining, landing } = ctx
  const own: ReportWithView = {
    ...main,
    buildErrors: [...main.buildErrors],
    runtimeErrors: [...main.runtimeErrors],
    consoleErrors: [...main.consoleErrors],
  }
  const results: RouteResult[] = [
    {
      key: landing.key,
      path: landing.path,
      report: own,
      design: landing.design,
      clean:
        !own.empty &&
        !own.buildErrors.length &&
        !own.consoleErrors.length &&
        own.runtimeErrors.length === landing.design.length,
    },
  ]
  const unchecked: string[] = []
  const visited = new Set([landing.path])
  const hrefs = new Set<string>()
  const collectLinks = async () => {
    const links = await bounded(() =>
      page.evaluate(() =>
        [...document.querySelectorAll('a[href]')].map(
          (a) => a.getAttribute('href') ?? '',
        ),
      ),
    )
    for (const link of links) {
      const local = link.replace(`/demo/${session}`, '')
      if (local.startsWith('/') && !local.startsWith('//')) hrefs.add(local)
    }
  }
  const queue = landing.leaves
    .filter((pattern) => pattern !== landing.key)
    .sort((a, b) => Number(hasParams(a)) - Number(hasParams(b)))
  if (queue.length) await collectLinks()
  for (const pattern of queue) {
    if (results.length >= MAX_SWEPT_ROUTES || remaining() < 4000) {
      unchecked.push(pattern)
      continue
    }
    const linked = resolveRoute(pattern, [...hrefs], landing.leaves)
    const target = linked ?? guessRoute(pattern)
    const errorsBefore = {
      console: main.consoleErrors.length,
      runtime: main.runtimeErrors.length,
    }
    let route: ReportWithView | undefined
    let inspected: Inspected | undefined
    let title: string | undefined
    try {
      await bounded(() => goRoute(page, session, target))
      for (let attempt = 0; attempt < 2; attempt++) {
        await bounded(() => sleep(attempt ? 1000 : Math.min(ctx.settleMs, 500)))
        const dom = await bounded(() => snapshot(page, session))
        route = {
          ok: false,
          buildErrors: dom.overlays,
          runtimeErrors: [
            ...main.runtimeErrors.slice(errorsBefore.runtime),
            ...dom.runtime,
          ],
          consoleErrors: main.consoleErrors.slice(errorsBefore.console),
          timedOut: false,
          empty: dom.empty,
        }
        inspected = await inspectRoute({ ...ctx, view: false }, route)
        if (!inspected.blank && !route.empty) break
      }
      title = await bounded(() =>
        page.evaluate(
          () =>
            document
              .querySelector(
                '[data-mini-panel] main [role="tab"][aria-selected="true"], [data-mini-panel] main :is(h1, h2, h3, h4, h5, h6)',
              )
              ?.textContent?.trim() || undefined,
        ),
      )
      await collectLinks()
    } catch (error) {
      if (error instanceof errors.TimeoutError) {
        unchecked.push(pattern)
        continue
      }
      route = {
        ok: false,
        buildErrors: [],
        runtimeErrors: [
          `Route check failed: ${error instanceof Error ? error.message : String(error)}`,
        ],
        consoleErrors: [],
        timedOut: false,
        empty: false,
      }
    }
    if (inspected && visited.has(inspected.path)) continue
    if (inspected) visited.add(inspected.path)
    const blank = !!inspected?.blank || !!route?.empty
    const missingRow = hasParams(pattern) && !linked && blank
    results.push({
      key: pattern,
      path: inspected?.path ?? target,
      ...(title ? { title } : {}),
      report: route!,
      design: inspected?.design ?? [],
      clean:
        !!route &&
        !route.empty &&
        !route.buildErrors.length &&
        !route.consoleErrors.length &&
        route.runtimeErrors.length === (inspected?.design.length ?? 0),
      ...(missingRow
        ? {
            note: `no mock row for ${pattern}: the page shows nothing for id 1; not checked`,
          }
        : {}),
    })
  }
  return { results, unchecked }
}

// One load of the panel, then every leaf route in the same page, with a report per route.
export async function sweepPreview(
  url: string,
  opts: { view?: boolean } = {},
): Promise<ReportWithView> {
  return loadPreview(
    url,
    { view: opts.view, timeoutMs: SWEEP_TIMEOUT_MS },
    async (page, report, _remaining, _design, probe) => {
      if (!page || !probe || report.timedOut || !probe.landing.leaves.length)
        return report
      const { results, unchecked } = await collectRoutes(probe, report)
      if (results.length < 2 && !unchecked.length)
        return { ...report, unchecked: [] }
      const swept = results.map((result): RouteReport => ({
        path: result.path,
        ...(result.title ? { title: result.title } : {}),
        ok: result.note
          ? true
          : !result.report.empty && !routeErrors(result.report).length,
        errors: result.note ? [] : routeErrors(result.report),
        ...(result.note ? { note: result.note } : {}),
      }))
      const flat = (pick: (r: PreviewReport) => string[]) =>
        unique(results.filter((r) => !r.note).flatMap((r) => pick(r.report)))
      return {
        ...report,
        buildErrors: flat((r) => r.buildErrors),
        runtimeErrors: flat((r) => r.runtimeErrors),
        consoleErrors: flat((r) => r.consoleErrors),
        ok: swept.every((r) => r.ok),
        routes: swept,
        unchecked,
      }
    },
  )
}

async function loadPreview<T>(
  url: string,
  opts: {
    timeoutMs?: number
    settleMs?: number
    route?: string
    view?: boolean
    viewport?: { width: number; height: number }
  },
  consume: (
    page: Page | undefined,
    report: ReportWithView,
    remaining: () => number,
    design: string[],
    probe?: Probe & { landing: Inspected },
  ) => Promise<T>,
): Promise<T> {
  const deadline = Date.now() + (opts.timeoutMs ?? 15_000)
  const settleMs = opts.settleMs ?? 1500
  const remaining = () => Math.max(1, deadline - Date.now())
  const bounded = async <R>(work: () => Promise<R>): Promise<R> => {
    if (Date.now() >= deadline)
      throw new errors.TimeoutError('Preview deadline exceeded')
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      return await Promise.race([
        work(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new errors.TimeoutError('Preview deadline exceeded')),
            remaining(),
          )
        }),
      ])
    } finally {
      clearTimeout(timer)
    }
  }
  const session = new URL(url).pathname.match(/^\/demo\/([^/]+)/)?.[1]
  for (let attempt = 0; ; attempt++) {
    const report: ReportWithView = {
      ok: false,
      buildErrors: [],
      runtimeErrors: [],
      consoleErrors: [],
      timedOut: false,
      empty: false,
    }
    let context: Awaited<ReturnType<Browser['newContext']>> | undefined
    let page: Page | undefined
    let optimizeReload = false
    try {
      const browser = await bounded(getBrowser)
      await bounded(async () => {
        const created = await browser.newContext({
          viewport: opts.viewport ?? { width: 1440, height: 900 },
          deviceScaleFactor: 1,
        })
        // Dispose even if creation finishes after the deadline race has already returned.
        if (Date.now() >= deadline) {
          void created.close().catch(() => {})
          return
        }
        context = created
      })
      page = await bounded(() => context!.newPage())
      await bounded(() => page!.addInitScript(observeSuspense, settleMs))
      page.on('response', (response) => {
        if (
          response.status() === 504 &&
          response.statusText().includes('Outdated Optimize Dep')
        )
          optimizeReload = true
      })
      page.on('console', (message) => {
        const text = message.text()
        if (text.includes('optimized dependencies changed. reloading'))
          optimizeReload = true
        if (
          message.type() === 'error' &&
          !text.startsWith('[vite]') &&
          !text.startsWith('Download the React DevTools')
        )
          // React logs with a format string; Playwright returns it unfilled before the message.
          report.consoleErrors.push(text.replace(/^(?:%[a-z]\s*)+/i, ''))
      })
      page.on('pageerror', (error) => report.runtimeErrors.push(error.message))
      await bounded(() =>
        page!.goto(url, {
          timeout: remaining(),
          waitUntil: 'domcontentloaded',
        }),
      )
      while (!optimizeReload) {
        const dom = await bounded(() => snapshot(page!, session))
        if (dom.ready || dom.empty || dom.runtime.length || dom.overlays.length)
          break
        await bounded(() => sleep(50))
      }
      if (opts.route && !optimizeReload)
        await bounded(() => goRoute(page!, session, opts.route!))
      await bounded(() => settle(page!, settleMs))
      if (optimizeReload && attempt < 2) continue
      if (optimizeReload)
        report.buildErrors.push(
          'Vite optimized dependencies kept changing after 2 retries.',
        )
      const dom = await bounded(() => snapshot(page!, session))
      report.buildErrors.push(...dom.overlays)
      report.runtimeErrors.push(...dom.runtime)
      report.empty = dom.empty
      // A component may start suspending again during the settle window.
      if (
        !dom.ready &&
        !dom.empty &&
        !dom.runtime.length &&
        !dom.overlays.length &&
        !optimizeReload
      ) {
        while (true) {
          await bounded(() => sleep(50))
          const current = await bounded(() => snapshot(page!, session))
          if (
            current.ready ||
            current.empty ||
            current.runtime.length ||
            current.overlays.length
          ) {
            report.buildErrors.push(...current.overlays)
            report.runtimeErrors.push(...current.runtime)
            report.empty = current.empty
            break
          }
        }
      }
      report.buildErrors = [...new Set(report.buildErrors)]
      report.runtimeErrors = [...new Set(report.runtimeErrors)]
      report.consoleErrors = [...new Set(report.consoleErrors)]
      const probe: Probe = {
        page: page!,
        session,
        view: opts.view,
        bounded,
        remaining,
        settleMs,
      }
      const landing = await inspectRoute(probe, report)
      return await bounded(() =>
        consume(page, report, remaining, landing.design, { ...probe, landing }),
      )
    } catch (error) {
      // A demo write can trigger a Vite reload while this page is being inspected.
      if (
        attempt < 2 &&
        Date.now() < deadline &&
        error instanceof Error &&
        error.message.includes('Execution context was destroyed')
      )
        continue
      report.ok = false
      if (error instanceof errors.TimeoutError) report.timedOut = true
      else
        report.buildErrors.push(
          error instanceof Error ? error.message : String(error),
        )
      return await consume(undefined, report, remaining, [])
    } finally {
      // BrowserContext.close force-disposes its targets; never wait on the blocked renderer.
      if (context) {
        let timer: ReturnType<typeof setTimeout> | undefined
        try {
          await Promise.race([
            context.close().catch(() => {}),
            new Promise<void>((resolve) => {
              timer = setTimeout(resolve, 250)
            }),
          ])
        } finally {
          clearTimeout(timer)
        }
      }
    }
  }
}

export function compactView(
  snapshot: string,
  tables: PreviewView['tables'],
): string {
  const headers = tables.flatMap((table) => table.headers)
  let header = 0
  let headerIndent = -1
  const lines: string[] = []
  for (const line of snapshot.split('\n')) {
    const indent = line.search(/\S/)
    if (headerIndent >= 0 && indent > headerIndent) continue
    headerIndent = -1
    if (/^\s*- columnheader\b/.test(line)) {
      headerIndent = indent
      const title = headers[header++]?.text
      lines.push(
        title === undefined
          ? line
          : `${' '.repeat(indent)}- columnheader ${JSON.stringify(title)}`,
      )
    } else {
      // MRT repeats every cell in its row name; keep the cells, not their aggregate.
      lines.push(line.replace(/^(\s*- row) ".*"(:?)$/, '$1$2'))
    }
  }
  const text = lines
    .map((line) =>
      line.replace(/^ +/, (spaces) => ' '.repeat(spaces.length / 2)),
    )
    .join('\n')
  if (Buffer.byteLength(text) <= 4096) return text
  let cut = ''
  let bytes = 0
  for (const char of text) {
    bytes += Buffer.byteLength(char)
    if (bytes > 4096 - Buffer.byteLength('\n[cut]')) break
    cut += char
  }
  return `${cut}\n[cut]`
}

export async function checkPreview(
  url: string,
  opts?: {
    timeoutMs?: number
    settleMs?: number
    route?: string
    view?: boolean
  },
): Promise<PreviewReport & { view?: PreviewView }> {
  return loadPreview(url, opts ?? {}, async (_page, report) => report)
}

export function tileRects(height: number, tile = 1400, max = 4) {
  const count = Math.ceil(height / tile)
  return {
    rects: Array.from({ length: Math.min(count, max) }, (_, i) => ({
      y: i * tile,
      height: Math.min(tile, height - i * tile),
    })),
    dropped: Math.max(0, count - max),
  }
}

export async function expandScroller(page: Page): Promise<number> {
  return page.evaluate(() => {
    // Descendants first: expanding one may make its parent scrollable too.
    for (const node of [
      ...document.querySelectorAll<HTMLElement>('*'),
    ].reverse()) {
      if (
        node.clientHeight > 0 &&
        node.scrollHeight > node.clientHeight &&
        /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)
      ) {
        node.style.setProperty('height', 'auto', 'important')
        node.style.setProperty('max-height', 'none', 'important')
        node.style.setProperty('overflow', 'visible', 'important')
      }
    }
    return Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    )
  })
}

export async function capturePreview(
  url: string,
  file: string,
  o: { route?: string; full?: boolean; scrollTo?: string } = {},
): Promise<{
  pngs: Buffer[]
  files: string[]
  dropped: number
  report: PreviewReport
}> {
  return loadPreview(
    url,
    { route: o.route },
    async (page, report, remaining) => {
      if (!page || report.timedOut)
        throw new errors.TimeoutError('Preview screenshot deadline exceeded')
      if (o.scrollTo && !o.full) {
        const target = page.locator(o.scrollTo).first()
        await target.scrollIntoViewIfNeeded({ timeout: remaining() })
        const inside = await target.evaluate((node) => {
          const rect = node.getBoundingClientRect()
          return (
            rect.bottom > 0 &&
            rect.top < innerHeight &&
            rect.right > 0 &&
            rect.left < innerWidth
          )
        })
        ;(report.info ??= []).push(
          `scrollTo ${o.scrollTo}: ${inside ? 'inside' : 'outside'} viewport`,
        )
      }
      if (!o.full) {
        const png = await page.screenshot({
          path: file,
          type: 'png',
          scale: 'css',
          timeout: remaining(),
        })
        return { pngs: [png], files: [file], dropped: 0, report }
      }
      const { rects, dropped } = tileRects(await expandScroller(page))
      const pngs: Buffer[] = []
      const files: string[] = []
      for (const [i, rect] of rects.entries()) {
        const path = `${file.replace(/\.png$/i, '')}-${i + 1}.png`
        pngs.push(
          await page.screenshot({
            path,
            type: 'png',
            scale: 'css',
            fullPage: true,
            clip: { x: 0, width: 1440, ...rect },
            timeout: remaining(),
          }),
        )
        files.push(path)
      }
      return { pngs, files, dropped, report }
    },
  )
}

export async function screenshotPreview(
  url: string,
  file: string,
): Promise<Buffer> {
  return loadPreview(url, {}, async (page, report, remaining) => {
    if (!page || report.timedOut)
      throw new errors.TimeoutError('Preview screenshot deadline exceeded')
    await expandScroller(page)
    return page.screenshot({
      path: file,
      type: 'png',
      fullPage: true,
      scale: 'css',
      timeout: remaining(),
    })
  })
}

interface SnapRef {
  file: string
  line: number
  col: number
  component: string
  key?: string
  occurrence?: number
  text?: string
  path?: number[]
}

// Clips the element a selection points at, in the same page the agent sees.
export async function snapSelection(
  url: string,
  ref: SnapRef,
  o: { route: string; width: number },
): Promise<{
  png: Buffer
  w: number
  h: number
  mime: 'image/png' | 'image/jpeg'
} | null> {
  return loadPreview(
    url,
    {
      route: o.route,
      settleMs: 600,
      timeoutMs: 8000,
      viewport: { width: o.width, height: 900 },
    },
    async (page, report, remaining) => {
      if (!page || report.timedOut)
        throw new errors.TimeoutError('Snap deadline exceeded')
      const handle = await page.evaluateHandle(async (r) => {
        const module = '/selector/resolve.ts'
        const { findBySource, findMoved } = await import(
          /* @vite-ignore */ module
        )
        const match =
          (r.file &&
            findBySource(r.file, r.line, r.col, r.key, r.occurrence)) ||
          (r.file &&
            findMoved(r.file, r.line, r.component, r.key, r.occurrence)) ||
          null
        let node: Element | null = null
        if (match) {
          const path = r.path ?? []
          node = match.hosts[path[0] ?? 0] ?? match.hosts[0] ?? null
          for (const index of path.slice(1)) {
            const next: Element | undefined = node?.children[index]
            if (!next) break
            node = next
          }
        } else if (r.text) {
          const want = r.text.replace(/\s+/g, ' ').trim()
          node =
            [...document.querySelectorAll('body *')].find(
              (el) =>
                el.children.length === 0 &&
                el.textContent?.replace(/\s+/g, ' ').trim() === want,
            ) ?? null
        }
        return node
      }, ref)
      const element = handle.asElement()
      if (!element) return null
      await element.scrollIntoViewIfNeeded({ timeout: remaining() })
      const box = await element.boundingBox()
      const view = page.viewportSize()!
      if (!box || box.width < 1 || box.height < 1) return null
      const x = Math.max(0, box.x - 8)
      const y = Math.max(0, box.y - 8)
      const clip = {
        x,
        y,
        width: Math.min(view.width - x, box.x + box.width + 8 - x, view.width),
        height: Math.min(box.y + box.height + 8 - y, 1400),
      }
      let png = await page.screenshot({
        clip,
        type: 'png',
        scale: 'css',
        timeout: remaining(),
      })
      let mime: 'image/png' | 'image/jpeg' = 'image/png'
      if (png.byteLength > 4 * 1024 * 1024) {
        png = await page.screenshot({
          clip,
          type: 'jpeg',
          quality: 80,
          scale: 'css',
        })
        mime = 'image/jpeg'
      }
      return {
        png,
        w: Math.round(clip.width),
        h: Math.round(clip.height),
        mime,
      }
    },
  )
}
