import type * as ResolveModule from '../../preview/selector/resolve.ts'
import type * as VisualModule from '../../preview/selector/visual.ts'
import type { Browser, Page } from 'playwright'

import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { APP_ROOT, DEMOS_DIR } from '../../server/paths.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser } from './server.ts'

declare global {
  interface Window {
    __selectionResolver: typeof ResolveModule
    __selectionVisual: typeof VisualModule
  }
}

type SourceEntry = {
  file: string
  line: number
  col: number
  component: string
}
let server: Awaited<ReturnType<typeof startPreviewServer>>
let browser: Browser
let cacheDir: string
const id = `e2e-sel-${randomUUID()}`
const fixture = join(APP_ROOT, 'tests/fixtures/selection')
const tagNamesSource =
  "const text = 'فارسی😀'; const Parts = { Box: function o() { return null; } }; const Alias = Parts.Box; export const elements = [<Parts.Box />, <Alias />, <p>{text}</p>];"
const lineOf = (source: string, text: string) =>
  source.split('\n').findIndex((line) => line.includes(text)) + 1

async function open(run: (page: Page) => Promise<void>) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1200 },
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  try {
    await page.goto(`${server.origin}/demo/${id}`)
    await page
      .locator('[data-mini-panel][data-sketch-panel-ready="1"]')
      .waitFor()
    await page
      .waitForFunction(
        () =>
          document.querySelector(
            '[data-test="counter"], [data-sketch-error], vite-error-overlay',
          ),
        undefined,
        { timeout: 10_000 },
      )
      .catch(async (error) => {
        throw new Error(
          `${error}\n${await page.locator('body').innerText()}\n${errors.join('\n')}`,
        )
      })
    expect(
      await page
        .locator('[data-sketch-error], vite-error-overlay')
        .allTextContents(),
    ).toEqual([])
    await page.locator('[data-test="counter"]').waitFor()
    await page.evaluate(async () => {
      const url = '/selector/resolve.ts'
      window.__selectionResolver = await new Function(
        'url',
        'return import(url)',
      )(url)
      window.__selectionVisual = await new Function(
        'url',
        'return import(url)',
      )('/selector/visual.ts')
    })
    await run(page)
  } finally {
    await page.close()
  }
}

async function locationOf(
  page: Page,
  selector: string,
): Promise<SourceEntry | null> {
  return page
    .locator(selector)
    .first()
    .evaluate((node) => {
      type Fiber = { memoizedProps: object; return: Fiber | null }
      const map = (
        globalThis as typeof globalThis & {
          __sketchSourceMap?: WeakMap<object, SourceEntry>
        }
      ).__sketchSourceMap
      const key = Object.keys(node).find((key) =>
        key.startsWith('__reactFiber$'),
      )
      let fiber = key ? (node as unknown as Record<string, Fiber>)[key] : null
      while (fiber) {
        const loc = map?.get(fiber.memoizedProps)
        if (loc) return loc
        fiber = fiber.return
      }
      return null
    })
}

async function resolve(
  page: Page,
  selector: string,
): Promise<SourceEntry | null> {
  return page.evaluate(
    (selector) =>
      window.__selectionResolver.resolveNode(document.querySelector(selector))
        ?.loc ?? null,
    selector,
  )
}

beforeAll(async () => {
  const port = e2ePort(6039)
  try {
    const result = execFileSync('lsof', [`-iTCP:${port}`, '-sTCP:LISTEN'], {
      encoding: 'utf8',
    })
    if (result.trim()) throw new Error(`port ${port} is in use`)
  } catch (error) {
    if (!(
      error &&
      typeof error === 'object' &&
      'status' in error &&
      error.status === 1
    ))
      throw error
  }
  await cp(fixture, join(DEMOS_DIR, id), { recursive: true })
  await writeFile(join(DEMOS_DIR, id, 'files/tag-names.tsx'), tagNamesSource)
  cacheDir = await mkdtemp(join(tmpdir(), 'sketch-selection-e2e-'))
  server = await startPreviewServer(port, { cacheDir })
  browser = await launchBrowser()
})

afterAll(async () => {
  await browser?.close()
  await server?.close()
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
  await rm(join(DEMOS_DIR, id), { recursive: true, force: true })
})

test('the shim records demo JSX on the element props', async () => {
  const source = await readFile(join(fixture, 'example.tsx'), 'utf8')
  const line = lineOf(source, '<Button onClick={() => showModal(NoteModal)}')
  await open(async (page) => {
    const loc = await locationOf(page, 'button:has-text("افزودن یادداشت")')
    expect(loc).toMatchObject({
      file: 'example.tsx',
      line,
      component: 'Button',
    })
    expect(loc?.col).toBe(source.split('\n')[line - 1].indexOf('<Button') + 1)
    expect(await locationOf(page, '[data-test="counter"]')).toMatchObject({
      file: 'example.tsx',
      line: lineOf(source, 'data-test="counter"') - 1,
      component: 'Button',
    })
  })
})

test('a keyed cell records returned props and UTF-16 columns after a Persian literal', async () => {
  const source = await readFile(join(fixture, 'files/columns.tsx'), 'utf8')
  const line = lineOf(source, "header: 'وضعیت', cell:")
  await open(async (page) => {
    const loc = await locationOf(
      page,
      'tbody tr:nth-child(3) [data-slot="badge"]',
    )
    expect(loc).toMatchObject({
      file: 'files/columns.tsx',
      line,
      component: 'Badge',
    })
    expect(loc?.col).toBe(source.split('\n')[line - 1].indexOf('<Badge') + 1)
  })
})

test('library and preview code record nothing', async () => {
  await open(async (page) => {
    expect(
      await locationOf(page, '[data-mini-panel] [data-slot="sidebar"]'),
    ).toBeNull()
    await page.getByRole('button', { name: 'حذف یادداشت', exact: true }).click()
    await page.getByRole('alertdialog').waitFor()
    expect(await locationOf(page, '[role="alertdialog"]')).toBeNull()
    expect(await locationOf(page, '[role="alertdialog"] button')).toBeNull()
    const previewLoc = await page
      .locator('[data-mini-panel]')
      .evaluate((node) => {
        type Fiber = { memoizedProps: object; return: Fiber | null }
        const map = (
          globalThis as typeof globalThis & {
            __sketchSourceMap?: WeakMap<object, SourceEntry>
          }
        ).__sketchSourceMap
        const key = Object.keys(node).find((key) =>
          key.startsWith('__reactFiber$'),
        )!
        const fiber = (node as unknown as Record<string, Fiber>)[key]
        return {
          present: Boolean(map),
          loc: map?.get(fiber.memoizedProps) ?? null,
        }
      })
    expect(previewLoc).toEqual({ present: true, loc: null })
  })
})

test('the fixture keeps the real form ref, tabs, counter and demo modal interactive', async () => {
  await open(async (page) => {
    await page.locator('[data-test="counter"]').click({ clickCount: 3 })
    expect(
      await page.locator('[data-test="counter-value"]').textContent(),
    ).toBe('3')
    await page
      .getByRole('textbox', { name: 'نام', exact: true })
      .fill('نام ثبت‌شده')
    await page.locator('[data-test="read-form"]').click()
    expect(await page.locator('[data-test="form-value"]').textContent()).toBe(
      'نام ثبت‌شده',
    )
    await page.getByRole('textbox', { name: 'توضیحات', exact: true }).waitFor()
    expect(
      await page.locator('[data-test="wrapped-text"]').innerText(),
    ).toMatch(/این متن در دو خط\s+نوشته شده است/)
    expect(await page.locator('[data-test="entity-text"]').textContent()).toBe(
      'نام & توضیحات',
    )
    await page.getByRole('tab', { name: 'بایگانی', exact: true }).click()
    expect(new URL(page.url()).pathname).toBe(`/demo/${id}/selection/second`)
    await page
      .getByRole('button', { name: 'افزودن یادداشت', exact: true })
      .click()
    await page.getByRole('dialog').waitFor()
    expect(await locationOf(page, '[role="dialog"] p')).toMatchObject({
      file: 'files/NoteModal.tsx',
    })
    await page
      .getByRole('button', { name: 'بستن یادداشت', exact: true })
      .click()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
  })
})

test('the runtime shares one map, names every supported type, and ignores non-demo sources', async () => {
  await open(async (page) => {
    const result = await page.evaluate(
      async ({ demo, outside }) => {
        const runtimeUrl = '/@id/__x00__sketch-jsx-dev-runtime'
        const mapUrl = '/selector/source-map.ts'
        // Keep Vitest's SSR import rewrite out of Playwright's serialized callback.
        const nativeImport = new Function('url', 'return import(url)')
        const { jsxDEV, Fragment } = await nativeImport(runtimeUrl)
        const { sourceMap } = await nativeImport(mapUrl)
        const map: WeakMap<object, SourceEntry> = sourceMap()
        const types = [
          'span',
          Object.assign(function Named() {}, { displayName: 'Display' }),
          function Named() {},
          {
            $$typeof: Symbol.for('react.forward_ref'),
            render: function Forwarded() {},
          },
          { $$typeof: Symbol.for('react.memo'), type: function Memoized() {} },
          Fragment,
        ]
        const names = types.map((type) => {
          const props = { key: 'keyed' }
          const element = jsxDEV(type, props, 'keyed', false, {
            fileName: demo,
            lineNumber: 2,
            columnNumber: 3,
          })
          return {
            loc: map.get(element.props),
            inputMapped: map.has(props),
            copied: element.props !== props,
          }
        })
        const ignored = [outside, undefined].map((fileName) => {
          const element = jsxDEV(
            'div',
            {},
            undefined,
            false,
            fileName ? { fileName, lineNumber: 1, columnNumber: 1 } : undefined,
          )
          return map.has(element.props)
        })
        return { singleton: map === sourceMap(), names, ignored }
      },
      {
        demo: join(DEMOS_DIR, id, 'files/names.tsx'),
        outside: join(DEMOS_DIR + '-other', id, 'example.tsx'),
      },
    )
    expect(result.singleton).toBe(true)
    expect(result.names.map((entry) => entry.loc)).toEqual(
      ['span', 'Display', 'Named', 'Forwarded', 'Memoized', 'Anonymous'].map(
        (component) => ({
          file: 'files/names.tsx',
          line: 2,
          col: 3,
          component,
        }),
      ),
    )
    expect(
      result.names.every((entry) => !entry.inputMapped && entry.copied),
    ).toBe(true)
    expect(result.ignored).toEqual([false, false])
  })
})

test('Button resolves to its own JSX', async () => {
  await open(async (page) => {
    expect(await resolve(page, '[data-test="counter"]')).toMatchObject({
      file: 'example.tsx',
      component: 'Button',
    })
  })
})

test('a CardTitle and TabLayout resolve by props', async () => {
  await open(async (page) => {
    const result = await page.evaluate(() => {
      const { resolveNode } = window.__selectionResolver
      let node = document.querySelector('[data-slot="card-title"]')!
      const section = resolveNode(node)
      while (node && resolveNode(node)?.loc.component !== 'TabLayout')
        node = node.parentElement!
      return { section: section?.loc, layout: resolveNode(node)?.loc }
    })
    expect(result.section).toMatchObject({
      file: 'example.tsx',
      component: 'CardTitle',
    })
    expect(result.layout).toMatchObject({
      file: 'example.tsx',
      component: 'TabLayout',
    })
  })
})

test('a column header resolves to table.DataTable', async () => {
  await open(async (page) => {
    expect(await resolve(page, 'th')).toMatchObject({
      file: 'example.tsx',
      component: 'table.DataTable',
    })
  })
})

test('a cell Badge resolves to the columns file on the Persian-literal line', async () => {
  const source = await readFile(join(fixture, 'files/columns.tsx'), 'utf8')
  const line = lineOf(source, "header: 'وضعیت', cell:")
  await open(async (page) => {
    expect(
      await resolve(page, 'tbody tr:nth-child(3) [data-slot="badge"]'),
    ).toEqual({
      file: 'files/columns.tsx',
      line,
      col: source.split('\n')[line - 1].indexOf('<Badge') + 1,
      component: 'Badge',
    })
  })
})

test('a tab label resolves to TabLayout', async () => {
  await open(async (page) => {
    expect(await resolve(page, '[role="tab"]')).toMatchObject({
      file: 'example.tsx',
      component: 'TabLayout',
    })
  })
})

test('a form field resolves to field.Input inside Form and the form API still reads it', async () => {
  await open(async (page) => {
    const result = await page.evaluate(() => {
      const { resolveNode } = window.__selectionResolver
      const { pickVisual, ladder } = window.__selectionVisual
      const input = document.querySelector('input[name="name"]')!
      const field = resolveNode(input)!
      const form = ladder(pickVisual(input)!).find((rung) =>
        rung.node.matches('form'),
      )
      return {
        field: field.loc.component,
        parent: form && resolveNode(form.node)?.loc,
      }
    })
    expect(result.field).toBe('field.Input')
    expect(result.parent).toMatchObject({
      file: 'example.tsx',
      component: 'Form',
    })
    await page
      .getByRole('textbox', { name: 'نام', exact: true })
      .fill('نام از فرم')
    await page.locator('[data-test="read-form"]').click()
    expect(await page.locator('[data-test="form-value"]').textContent()).toBe(
      'نام از فرم',
    )
  })
})

test('a demo modal opened by showModal resolves to its own JSX', async () => {
  await open(async (page) => {
    await page
      .getByRole('button', { name: 'افزودن یادداشت', exact: true })
      .click()
    await page.getByRole('dialog').waitFor()
    expect(await resolve(page, '[role="dialog"] p')).toMatchObject({
      file: 'files/NoteModal.tsx',
      component: 'p',
    })
    const found = await page.evaluate(() => {
      const { resolveNode, findBySource } = window.__selectionResolver
      const r = resolveNode(document.querySelector('[role="dialog"] p'))!
      const match = findBySource(r.loc.file, r.loc.line, r.loc.col, r.key)
      return {
        same: match?.fiber === r.fiber,
        text: match?.hosts[0]?.textContent,
      }
    })
    expect(found).toEqual({ same: true, text: 'متن پنجرهٔ یادداشت' })
  })
})

test('a library showConfirm dialog resolves to nothing', async () => {
  await open(async (page) => {
    await page.getByRole('button', { name: 'حذف یادداشت', exact: true }).click()
    await page.getByRole('alertdialog').waitFor()
    expect(await resolve(page, '[role="alertdialog"]')).toBeNull()
    expect(await resolve(page, '[role="alertdialog"] button')).toBeNull()
  })
})

test('a TooltipTrigger child resolves to TooltipTrigger and an icon resolves to the icon JSX', async () => {
  await open(async (page) => {
    expect(
      await resolve(page, 'button[aria-label="ویرایش یادداشت"]'),
    ).toMatchObject({
      file: 'example.tsx',
      component: 'TooltipTrigger',
    })
    expect(
      await resolve(page, 'button[aria-label="ویرایش یادداشت"] svg path'),
    ).toMatchObject({
      file: 'example.tsx',
      component: 'IconEdit',
    })
  })
})

test('the MiniPanel frame, a textless library node and null resolve to nothing', async () => {
  await open(async (page) => {
    expect(await resolve(page, '[data-mini-panel]')).toBeNull()
    expect(
      await resolve(page, '[data-mini-panel] [data-slot="sidebar"]'),
    ).toBeNull()
    expect(await resolve(page, 'does-not-exist')).toBeNull()
    const textLoc = await page.evaluate(
      () =>
        window.__selectionResolver.resolveNode(
          document.querySelector('[data-test="entity-text"]')!.firstChild,
        )?.loc,
    )
    expect(textLoc).toMatchObject({ component: 'p' })
  })
})

test('the visual ladder selects the button and its source-backed section, skipping layout wrappers', async () => {
  await open(async (page) => {
    const result = await page.evaluate(() => {
      const { resolveNode } = window.__selectionResolver
      const { pickVisual, ladder } = window.__selectionVisual
      const node = document.querySelector('[data-test="counter"]')!
      const button = resolveNode(node)!
      const rungs = ladder(pickVisual(node)!)
      return {
        sources: rungs.map((rung) => resolveNode(rung.node)?.loc.component),
        first: rungs[0].node === node,
        sectionTitle: rungs.find(
          (rung) => resolveNode(rung.node)?.loc.component === 'Card',
        )?.title,
        hosts: button.hosts.map((host) => host.tagName),
        box: button.rect && {
          width: button.rect.width,
          height: button.rect.height,
        },
      }
    })
    expect(result.first).toBe(true)
    expect(result.sources[0]).toBe('Button')
    expect(result.sources).toContain('Card')
    expect(result.sources).not.toContain('div')
    expect(result.sources).not.toContain('MiniPanel')
    expect(result.sectionTitle).toBe('لیست یادداشت‌ها')
    expect(result.hosts).toEqual(['BUTTON'])
    expect(result.box?.width).toBeGreaterThan(0)
    expect(result.box?.height).toBeGreaterThan(0)
  })
})

test('findBySource finds an element inside MiniPanel', async () => {
  await open(async (page) => {
    const result = await page.evaluate(() => {
      const { roots, resolveNode, findBySource } = window.__selectionResolver
      const button = document.querySelector('[data-test="counter"]')!
      const r = resolveNode(button)!
      const found = findBySource(r.loc.file, r.loc.line, r.loc.col)
      return {
        roots: roots().length,
        same: found?.fiber === r.fiber,
        hosts: found?.hosts.includes(button),
        missing: findBySource('missing.tsx', 1, 1),
      }
    })
    expect(result.roots).toBeGreaterThanOrEqual(1)
    expect(result.same).toBe(true)
    expect(result.hosts).toBe(true)
    expect(result.missing).toBeNull()
  })
})

test('after three counter clicks findBySource reads the current tree', async () => {
  await open(async (page) => {
    const loc = await resolve(page, '[data-test="counter-value"]')
    for (let i = 0; i < 3; i++)
      await page.locator('[data-test="counter"]').click()
    expect(
      await page.locator('[data-test="counter-value"]').textContent(),
    ).toBe('3')
    const result = await page.evaluate((loc) => {
      const { resolveNode, findBySource } = window.__selectionResolver
      const found = findBySource(loc!.file, loc!.line, loc!.col)!
      return {
        prop: found.fiber.memoizedProps?.children,
        text: found.hosts.map((node) => node.textContent).join(''),
        same:
          resolveNode(document.querySelector('[data-test="counter-value"]'))
            ?.fiber === found.fiber,
      }
    }, loc)
    expect(result).toEqual({ prop: 3, text: '3', same: true })
  })
})

test('a cell Badge on row 3 is found by its row key', async () => {
  await open(async (page) => {
    const result = await page.evaluate(() => {
      const { resolveNode, findBySource } = window.__selectionResolver
      const rows = [
        ...document.querySelectorAll('tbody tr [data-slot="badge"]'),
      ].map((node) => resolveNode(node)!)
      const r = rows[2]
      // resolveNode no longer walks the tree, so it may return the alternate of the live fiber.
      const twin = (
        a?: { fiber: object & { alternate?: unknown } },
        b?: { fiber: object },
      ) => !!a && !!b && (a.fiber === b.fiber || a.fiber.alternate === b.fiber)
      const found = findBySource(r.loc.file, r.loc.line, r.loc.col, r.key)
      return {
        keys: rows.map((r) => r.key),
        locs: rows.map((r) => r.loc),
        text: found?.hosts.map((node) => node.textContent).join(''),
        same: twin(found ?? undefined, r),
        first: twin(
          findBySource(r.loc.file, r.loc.line, r.loc.col) ?? undefined,
          rows[0],
        ),
        missing: findBySource(r.loc.file, r.loc.line, r.loc.col, 'missing-row'),
      }
    })
    expect(result.keys[2]).toContain('note-3')
    expect(new Set(result.keys).size).toBe(3)
    expect(result.locs[0]).toEqual(result.locs[2])
    expect(result.text).toBe('در انتظار')
    expect(result.same).toBe(true)
    expect(result.first).toBe(true)
    expect(result.missing).toBeNull()
  })
})

test('source tag names preserve aliases, member expressions and first-line UTF-16 columns', async () => {
  await open(async (page) => {
    const locs = await page.evaluate(
      async (url) => {
        const nativeImport = new Function('url', 'return import(url)')
        const { elements } = await nativeImport(url)
        const { sourceMap } = await nativeImport('/selector/source-map.ts')
        return elements.map((element: { props: object }) =>
          sourceMap().get(element.props),
        )
      },
      `/@fs${join(DEMOS_DIR, id, 'files/tag-names.tsx')}`,
    )
    expect(locs).toEqual(
      ['Parts.Box', 'Alias', 'p'].map((component) => ({
        file: 'files/tag-names.tsx',
        line: 1,
        col: tagNamesSource.indexOf(`<${component}`) + 1,
        component,
      })),
    )
  })
})

test('host unions include only top-level elements and empty components have no rect', async () => {
  await open(async (page) => {
    const result = await page.evaluate(async () => {
      const url = '/selector/source-map.ts'
      const { sourceMap } = await new Function('url', 'return import(url)')(url)
      const { resolveNode } = window.__selectionResolver
      const base = resolveNode(document.querySelector('[data-test="counter"]'))!
      const empty = {
        ...base.fiber,
        tag: 0,
        key: null,
        stateNode: null,
        child: null,
        return: null,
        sibling: null,
        alternate: null,
        memoizedProps: {},
      }
      sourceMap().set(empty.memoizedProps, {
        file: 'empty.tsx',
        line: 1,
        col: 1,
        component: 'Empty',
      })
      const probe = document.createElement('span')
      const attached = probe as unknown as Record<string, unknown>
      attached.__reactFiber$test = empty
      attached.__reactProps$test = empty.memoizedProps
      const noHosts = resolveNode(probe)!
      const first = document.querySelector('[data-test="counter"]')!
      const second = document.querySelector('[data-test="counter-value"]')!
      const nested = { ...base.fiber, tag: 5, stateNode: first, sibling: null }
      const right = {
        ...base.fiber,
        tag: 5,
        stateNode: second,
        child: nested,
        sibling: null,
      }
      const left = {
        ...base.fiber,
        tag: 5,
        stateNode: first,
        child: null,
        sibling: right,
      }
      const union = { ...empty, child: left }
      attached.__reactFiber$test = union
      const withHosts = resolveNode(probe)!
      const a = first.getBoundingClientRect()
      const b = second.getBoundingClientRect()
      return {
        empty: { hosts: noHosts.hosts.length, rect: noHosts.rect },
        hosts: withHosts.hosts.map((node) => node.getAttribute('data-test')),
        bounds: withHosts.rect && [
          withHosts.rect.left,
          withHosts.rect.top,
          withHosts.rect.right,
          withHosts.rect.bottom,
        ],
        expected: [
          Math.min(a.left, b.left),
          Math.min(a.top, b.top),
          Math.max(a.right, b.right),
          Math.max(a.bottom, b.bottom),
        ],
      }
    })
    expect(result.empty).toEqual({ hosts: 0, rect: null })
    expect(result.hosts).toEqual(['counter', 'counter-value'])
    expect(result.bounds).toEqual(result.expected)
  })
})
