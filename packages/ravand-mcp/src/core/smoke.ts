// `ravand smoke`: opens every route and tab of a running or built panel in headless Chromium
// (desktop + phone), then saves each edit form unchanged against the localhost mock API.
// Reports facts only. Playwright is an optional dependency.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { createRequire } from 'node:module'
import { extname, isAbsolute, join, relative, resolve } from 'node:path'

import { addPackages, packageManager } from './package-manager.js'

export type SmokeFactKind =
  | 'page-error'
  | 'page-timeout'
  | 'routes-skipped'
  | 'console-error'
  | 'blank-page'
  | 'failed-request'
  | 'sideways-overflow'
  | 'save-no-request-no-error'
  | 'save-validation-error'
  | 'save-failed-request'
  | 'save-not-clickable'

export interface SmokeFact {
  kind: SmokeFactKind
  viewport: 'desktop' | 'phone'
  route: string
  detail: string
}

export interface SmokeResult {
  url: string
  routesChecked: number
  formsSaved: number
  facts: SmokeFact[]
}

export interface SmokeOptions {
  /** App folder (containing `dist/` or `src/`). Defaults to `process.cwd()`. */
  appDir?: string
  /** Already-running panel URL (e.g. `http://localhost:5190`). If omitted, serves `dist/`. */
  url?: string
  /** Skip the unchanged-save check on edit forms. */
  noSave?: boolean
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
}

/** True only for loopback hosts (`localhost`, `127.0.0.1`, `[::1]`). */
export function isLocalhostUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')
      return false
    return (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '[::1]' ||
      parsed.hostname === '::1'
    )
  } catch {
    return false
  }
}

function installChromium(appDir: string): string {
  const pm = packageManager(appDir)
  const exec =
    pm === 'npm'
      ? 'npx'
      : pm === 'pnpm'
        ? 'pnpm exec'
        : pm === 'bun'
          ? 'bunx'
          : 'yarn'
  return `${exec} playwright install chromium`
}

/** One-line install instruction when Playwright is not installed. */
export function playwrightInstallHint(appDir: string): string {
  return `Playwright is not installed. Install it with: ${addPackages(packageManager(appDir), ['playwright'], true)} && ${installChromium(appDir)}`
}

/** One-line install instruction when Playwright is there but its browser is not. */
export function browserInstallHint(appDir: string): string {
  return `Playwright's Chromium is not installed. Install it with: ${installChromium(appDir)}`
}

interface PlaywrightModule {
  chromium: {
    launch(options?: { headless?: boolean }): Promise<{
      newContext(options?: {
        viewport?: { width: number; height: number }
      }): Promise<BrowserContext>
      close(): Promise<void>
    }>
  }
}

interface BrowserContext {
  newPage(): Promise<BrowserPage>
  close(): Promise<void>
}

interface BrowserResponse {
  url(): string
  status(): number
  request(): { method(): string; resourceType(): string }
}

interface BrowserRequest {
  url(): string
  method(): string
  failure(): { errorText: string } | null
}

interface BrowserPage {
  goto(
    url: string,
    options?: {
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle'
      timeout?: number
    },
  ): Promise<BrowserResponse | null>
  waitForLoadState(
    state?: 'load' | 'domcontentloaded' | 'networkidle',
    options?: { timeout?: number },
  ): Promise<void>
  waitForTimeout(ms: number): Promise<void>
  url(): string
  evaluate<T>(fnOrExpr: string | (() => T)): Promise<T>
  locator(selector: string): BrowserLocator
  on(event: 'pageerror', listener: (error: Error) => void): void
  on(
    event: 'console',
    listener: (msg: { type(): string; text(): string }) => void,
  ): void
  on(event: 'response', listener: (res: BrowserResponse) => void): void
  on(event: 'request', listener: (req: BrowserRequest) => void): void
  on(event: 'requestfailed', listener: (req: BrowserRequest) => void): void
  off(event: string, listener: (...args: never[]) => void): void
  close(): Promise<void>
}

interface BrowserLocator {
  count(): Promise<number>
  first(): BrowserLocator
  nth(index: number): BrowserLocator
  isVisible(): Promise<boolean>
  isDisabled(): Promise<boolean>
  click(options?: { timeout?: number }): Promise<void>
  getAttribute(name: string): Promise<string | null>
  innerText(): Promise<string>
}

/** Resolves `playwright` (or `playwright-core`) from `appDir`, `process.cwd()`, or here. */
async function loadPlaywright(
  appDir: string,
): Promise<PlaywrightModule | null> {
  const roots = [
    join(resolve(appDir), 'package.json'),
    join(process.cwd(), 'package.json'),
    import.meta.url,
  ]
  for (const from of roots) {
    for (const pkg of ['playwright', 'playwright-core']) {
      try {
        const req = createRequire(from)
        const resolved = req.resolve(pkg)
        const mod = (await import(resolved)) as PlaywrightModule & {
          default?: PlaywrightModule
        }
        return mod.chromium ? mod : (mod.default ?? null)
      } catch {
        // try next location
      }
    }
  }
  return null
}

/** Serves a built SPA `dist/` folder on `http://127.0.0.1:<ephemeral-port>`. */
export async function serveDist(
  distDir: string,
): Promise<{ url: string; close: () => Promise<void> }> {
  const root = resolve(distDir)
  const indexHtml = readFileSync(join(root, 'index.html'))
  const server: Server = createServer((req, res) => {
    let decoded: string
    try {
      decoded = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Bad Request')
      return
    }
    const pathname = decoded.replace(/^\/+/, '')
    const candidate = resolve(root, pathname)
    const rel = relative(root, candidate)
    if (rel.startsWith('..') || isAbsolute(rel)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Forbidden')
      return
    }
    if (rel !== '' && existsSync(candidate) && statSync(candidate).isFile()) {
      const ext = extname(candidate).toLowerCase()
      res.writeHead(200, {
        'Content-Type': MIME[ext] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      res.end(readFileSync(candidate))
      return
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    })
    res.end(indexHtml)
  })
  await new Promise<void>((res, rej) => {
    server.once('error', rej)
    server.listen(0, '127.0.0.1', () => res())
  })
  const addr = server.address()
  if (!addr || typeof addr === 'string') {
    server.close()
    throw new Error('Could not bind local server for dist/.')
  }
  return {
    url: `http://127.0.0.1:${addr.port}`,
    close: () =>
      new Promise<void>((res) => {
        server.close(() => res())
        server.closeAllConnections()
      }),
  }
}

/** Normalizes a route path into a structural pattern so we sample one record per detail route. */
export function routePattern(pathname: string): string {
  return pathname
    .split('/')
    .map((seg, i) =>
      // Any segment containing a digit (e.g. `12`, `e1`, `EMP001`, `ord-1`, `2026-12`) or UUID after root
      i > 1 && (/\d/.test(seg) || /^[0-9a-f]{8,}$/i.test(seg)) ? ':id' : seg,
    )
    .join('/')
}

function isSameOriginInternal(href: string, origin: string): string | null {
  try {
    const parsed = new URL(href, origin)
    if (parsed.origin !== origin) return null
    if (!parsed.pathname.startsWith('/')) return null
    return parsed.pathname
  } catch {
    return null
  }
}

async function settle(page: BrowserPage, ms = 300): Promise<void> {
  try {
    await page.waitForLoadState('networkidle', { timeout: 1500 })
  } catch {
    // Some pages poll or keep connections open; continue after timeout.
  }
  await page.waitForTimeout(ms)
}

interface PageSnapshot {
  textLength: number
  hasVisual: boolean
  tabListBlankBelow: boolean
  overflowPx: number
  links: string[]
  tabLinks: string[]
  hasForm: boolean
  isEditRoute: boolean
}

const INSPECT_PAGE_EXPR = `(() => {
  const main =
    document.querySelector('main') ??
    document.getElementById('root') ??
    document.body;
  const text = (main?.innerText ?? '').trim();
  const hasVisual = Boolean(
    main?.querySelector('svg, canvas, img, input, textarea, select, table'),
  );
  let tabListBlankBelow = false;
  const tablist = main?.querySelector('[role="tablist"]');
  if (tablist && main) {
    const clone = main.cloneNode(true);
    for (const el of clone.querySelectorAll(
      '[role="tablist"], header, nav, [data-slot="page-header"], h1',
    )) {
      el.remove();
    }
    const belowText = (clone.innerText ?? '').trim();
    const belowVisual = Boolean(
      clone.querySelector('form, table, input, textarea, canvas, [data-slot="card"]'),
    );
    if (!belowText && !belowVisual) tabListBlankBelow = true;
  }
  const overflowPx = Math.max(
    0,
    Math.round(
      document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  );
  const links = Array.from(document.querySelectorAll('a[href]'))
    .map((a) => a.getAttribute('href') ?? '')
    .filter(Boolean);
  const tabLinks = Array.from(
    document.querySelectorAll('[role="tablist"] a[href]'),
  )
    .map((a) => a.getAttribute('href') ?? '')
    .filter(Boolean);
  const hasForm = Boolean(document.querySelector('form button[type="submit"]'));
  return {
    textLength: text.length,
    hasVisual,
    tabListBlankBelow,
    overflowPx,
    links,
    tabLinks,
    hasForm,
  };
})()`

const HAS_MOCK_WORKER_EXPR = `(async () => {
  if (navigator.serviceWorker?.controller?.scriptURL?.includes('mockServiceWorker'))
    return true;
  const regs = (await navigator.serviceWorker?.getRegistrations?.()) ?? [];
  return regs.some((r) =>
    (r.active?.scriptURL ?? r.installing?.scriptURL ?? '').includes('mockServiceWorker'),
  );
})()`

const FORM_ERRORS_EXPR = `(() => {
  const msgs = new Set();
  for (const el of document.querySelectorAll(
    '[data-slot="field-error"], form [role="alert"], [role="alert"][data-slot="alert"]',
  )) {
    const t = el.innerText?.trim();
    if (t) msgs.add(t);
  }
  const invalidCount = document.querySelectorAll('form [aria-invalid="true"]').length;
  return { messages: [...msgs], invalidCount };
})()`

async function inspectPage(
  page: BrowserPage,
  origin: string,
): Promise<PageSnapshot> {
  const data = await page.evaluate<{
    textLength: number
    hasVisual: boolean
    tabListBlankBelow: boolean
    overflowPx: number
    links: string[]
    tabLinks: string[]
    hasForm: boolean
  }>(INSPECT_PAGE_EXPR)

  const pathname = new URL(page.url()).pathname
  return {
    ...data,
    links: data.links
      .map((h) => isSameOriginInternal(h, origin))
      .filter((p): p is string => Boolean(p)),
    tabLinks: data.tabLinks
      .map((h) => isSameOriginInternal(h, origin))
      .filter((p): p is string => Boolean(p)),
    isEditRoute: /\/edit\/?$/.test(pathname),
  }
}

/** Runs the smoke check and returns all observed facts. */
export async function smoke(options: SmokeOptions = {}): Promise<SmokeResult> {
  const appDir = resolve(options.appDir ?? process.cwd())

  if (options.url && !options.noSave && !isLocalhostUrl(options.url)) {
    throw new Error(
      `Refusing to save against non-localhost URL "${options.url}". Pass --no-save to check routes without saving.`,
    )
  }

  const pw = await loadPlaywright(appDir)
  if (!pw) {
    throw new Error(playwrightInstallHint(appDir))
  }

  let server: { url: string; close: () => Promise<void> } | undefined
  let baseUrl = options.url?.replace(/\/+$/, '')

  if (!baseUrl) {
    const distDir = join(appDir, 'dist')
    if (!existsSync(join(distDir, 'index.html'))) {
      throw new Error(
        `No built panel in "${distDir}". Build with mock API first (vite build --mode mock) or pass --url http://localhost:<port>.`,
      )
    }
    server = await serveDist(distDir)
    baseUrl = server.url
  }

  const origin = new URL(baseUrl).origin
  const facts: SmokeFact[] = []
  const visitedPaths: string[] = []
  const editPaths = new Set<string>()
  let formsSaved = 0

  // An open server would keep the process alive after the error.
  const browser = await pw.chromium
    .launch({ headless: true })
    .catch(async (error: unknown) => {
      await server?.close()
      if (/playwright install/.test(String(error)))
        throw new Error(browserInstallHint(appDir))
      throw error
    })
  try {
    // --- Pass 1: Desktop (1280x900) ---
    const desktopCtx = await browser.newContext({
      viewport: { width: 1280, height: 900 },
    })
    const page = await desktopCtx.newPage()

    let currentRoute = '/'
    let currentViewport: 'desktop' | 'phone' = 'desktop'
    const seenFactKeys = new Set<string>()
    const addFact = (
      kind: SmokeFactKind,
      route: string,
      detail: string,
      viewport: 'desktop' | 'phone' = currentViewport,
    ) => {
      const key = `${viewport}|${kind}|${route}|${detail}`
      if (seenFactKeys.has(key)) return
      seenFactKeys.add(key)
      facts.push({ kind, viewport, route, detail })
    }

    const attachListeners = (p: BrowserPage) => {
      p.on('pageerror', (err) => {
        addFact('page-error', currentRoute, err.message || String(err))
      })
      p.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text()
          // Ignore browser's own follow-up for an already-recorded HTTP error.
          if (
            /Failed to load resource: the server responded with a status of/.test(
              text,
            )
          )
            return
          addFact('console-error', currentRoute, text)
        }
      })
      p.on('response', (res) => {
        if (res.status() >= 400) {
          const url = res.url()
          if (url.endsWith('/favicon.ico')) return
          addFact(
            'failed-request',
            currentRoute,
            `${res.request().method()} ${new URL(url).pathname} -> ${res.status()}`,
          )
        }
      })
      p.on('requestfailed', (req) => {
        const err = req.failure()?.errorText ?? 'failed'
        if (/ERR_ABORTED/i.test(err)) return
        if (req.url().endsWith('/favicon.ico')) return
        addFact(
          'failed-request',
          currentRoute,
          `${req.method()} ${new URL(req.url()).pathname} (${err})`,
        )
      })
    }

    /** Opens a path. A page that does not load is a finding, not the end of the run. */
    const open = async (p: BrowserPage, path: string): Promise<boolean> => {
      currentRoute = path
      try {
        await p.goto(`${baseUrl}${path}`, {
          waitUntil: 'domcontentloaded',
          timeout: 15_000,
        })
        return true
      } catch (error) {
        // Nothing to check when the panel itself is not there.
        if (path === '/') throw error
        addFact(
          'page-timeout',
          path,
          String(error instanceof Error ? error.message : error).split('\n')[0],
        )
        return false
      }
    }

    attachListeners(page)

    // BFS crawl of all routes and tabs on desktop.
    const queue: string[] = ['/']
    const seenPatterns = new Set<string>()
    const queuedPaths = new Set<string>(['/'])
    const MAX_ROUTES = 35

    while (queue.length > 0 && visitedPaths.length < MAX_ROUTES) {
      const path = queue.shift()!
      if (!(await open(page, path))) continue
      if (visitedPaths.length === 0) {
        // Wait briefly for Vite dev / MSW initial boot on the first page load.
        for (let i = 0; i < 16; i++) {
          const ready = await page.evaluate<boolean>(
            `Boolean(document.querySelector('main, nav, a[href], [role="alert"]'))`,
          )
          if (ready) break
          await page.waitForTimeout(400)
        }
      }
      await settle(page)

      const landedPath = new URL(page.url()).pathname
      currentRoute = landedPath
      if (!visitedPaths.includes(landedPath)) visitedPaths.push(landedPath)
      seenPatterns.add(routePattern(landedPath))

      const snap = await inspectPage(page, origin)

      if (snap.textLength === 0 && !snap.hasVisual) {
        addFact('blank-page', landedPath, 'Page rendered no visible content')
      } else if (snap.tabListBlankBelow) {
        addFact(
          'blank-page',
          landedPath,
          'Tab layout rendered blank below the tabs',
        )
      }

      if (snap.overflowPx > 1) {
        addFact(
          'sideways-overflow',
          landedPath,
          `Horizontal overflow of ${snap.overflowPx}px`,
        )
      }

      if (snap.isEditRoute && snap.hasForm) {
        editPaths.add(landedPath)
      }

      // Enqueue newly discovered links (at most one sample per dynamic :id pattern).
      for (const link of [...snap.tabLinks, ...snap.links]) {
        if (link.startsWith('/login') || link.startsWith('/logout')) continue
        const pat = routePattern(link)
        if (queuedPaths.has(link) || seenPatterns.has(pat)) continue
        queuedPaths.add(link)
        seenPatterns.add(pat)
        queue.push(link)
      }
    }

    if (queue.length > 0)
      addFact(
        'routes-skipped',
        '/',
        `Stopped after ${MAX_ROUTES} routes; not opened: ${queue.join(', ')}`,
      )

    // Verify localhost mock API before saving any edit form.
    if (!options.noSave && editPaths.size > 0) {
      const hasMockWorker = await page.evaluate<boolean>(HAS_MOCK_WORKER_EXPR)
      // The worker file alone proves nothing: a dev server may proxy to a real API.
      if (!isLocalhostUrl(baseUrl) || !hasMockWorker) {
        throw new Error(
          `Refusing to save: no MSW mock API is running at "${baseUrl}". Start it with the mock API (or vite build --mode mock), or pass --no-save to check routes without saving.`,
        )
      }

      // Save each edit form unchanged.
      for (const editPath of editPaths) {
        if (!(await open(page, editPath))) continue
        await settle(page, 400)

        const submit = page.locator('form button[type="submit"]').first()
        if ((await submit.count()) === 0) continue

        const mutatingRequests: {
          method: string
          url: string
          status?: number
        }[] = []
        const onReq = (req: BrowserRequest) => {
          if (/^(POST|PUT|PATCH|DELETE)$/i.test(req.method())) {
            mutatingRequests.push({ method: req.method(), url: req.url() })
          }
        }
        const onRes = (res: BrowserResponse) => {
          if (/^(POST|PUT|PATCH|DELETE)$/i.test(res.request().method())) {
            const match = mutatingRequests.find(
              (r) => r.url === res.url() && r.status === undefined,
            )
            if (match) match.status = res.status()
            else
              mutatingRequests.push({
                method: res.request().method(),
                url: res.url(),
                status: res.status(),
              })
          }
        }

        page.on('request', onReq)
        page.on('response', onRes)
        const beforeUrl = page.url()
        let clicked = true
        try {
          await submit.click({ timeout: 5000 })
          await page.waitForTimeout(1000)
          await settle(page, 200)
        } catch {
          clicked = false
        } finally {
          page.off('request', onReq as (...args: never[]) => void)
          page.off('response', onRes as (...args: never[]) => void)
        }

        if (!clicked) {
          addFact(
            'save-not-clickable',
            editPath,
            'The Save button is disabled or covered on an unchanged edit form',
          )
          continue
        }
        formsSaved++

        if (mutatingRequests.length > 0) {
          for (const req of mutatingRequests) {
            if (req.status !== undefined && req.status >= 400) {
              addFact(
                'save-failed-request',
                editPath,
                `${req.method} ${new URL(req.url).pathname} -> ${req.status}`,
              )
            }
          }
        } else {
          // No request was sent. Did the form show a validation error or stay silent?
          const errors = await page.evaluate<{
            messages: string[]
            invalidCount: number
          }>(FORM_ERRORS_EXPR)
          const navigated = page.url() !== beforeUrl
          if (!navigated) {
            if (errors.messages.length > 0 || errors.invalidCount > 0) {
              addFact(
                'save-validation-error',
                editPath,
                errors.messages.length
                  ? `Unchanged record rejected: ${errors.messages.slice(0, 3).join(' | ')}`
                  : `Unchanged record rejected (${errors.invalidCount} invalid field(s))`,
              )
            } else {
              addFact(
                'save-no-request-no-error',
                editPath,
                'Clicked Save on unchanged edit form: sent no request and showed no error',
              )
            }
          }
        }
      }
    }

    await desktopCtx.close()

    // --- Pass 2: Phone (390x844) ---
    currentViewport = 'phone'
    const phoneCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    })
    const phonePage = await phoneCtx.newPage()
    attachListeners(phonePage)

    for (const path of visitedPaths) {
      if (!(await open(phonePage, path))) continue
      await settle(phonePage, 250)

      const snap = await inspectPage(phonePage, origin)
      if (snap.textLength === 0 && !snap.hasVisual) {
        addFact('blank-page', path, 'Page rendered no visible content', 'phone')
      } else if (snap.tabListBlankBelow) {
        addFact(
          'blank-page',
          path,
          'Tab layout rendered blank below the tabs',
          'phone',
        )
      }
      if (snap.overflowPx > 1) {
        addFact(
          'sideways-overflow',
          path,
          `Horizontal overflow of ${snap.overflowPx}px`,
          'phone',
        )
      }
    }

    await phoneCtx.close()

    return {
      url: baseUrl,
      routesChecked: visitedPaths.length,
      formsSaved,
      facts,
    }
  } finally {
    await browser.close()
    await server?.close()
  }
}

export function formatSmoke(result: SmokeResult): string {
  const lines: string[] = []
  for (const f of result.facts) {
    lines.push(`[${f.viewport}] ${f.route}  ${f.kind}  ${f.detail}`)
  }
  lines.push(
    '',
    `${result.routesChecked} routes, ${result.formsSaved} edit forms submitted, ${result.facts.length} finding${result.facts.length === 1 ? '' : 's'}`,
  )
  return lines.join('\n').trim()
}
