import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { DEMOS_DIR } from '../../server/paths.ts'
import {
  capturePreview,
  checkPreview,
  closeBrowser,
  screenshotPreview,
  sweepPreview,
} from '../../server/preview/browser.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { checkedReport } from '../../server/tools/preview-feedback.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'

let server: Awaited<ReturnType<typeof startPreviewServer>>
let shots: string
const sessions = [
  'good',
  'blank-content',
  'overflow',
  'fitting-table',
  'sticky-overflow',
  'tab-header',
  'vertical-scroll',
  'wasted-overflow',
  'unwrapped-overflow',
  'loose-overflow',
  'unpinned-overflow',
  'syntax',
  'render',
  'console',
  'empty',
  'panel',
  'optimize',
  'missing',
  'never-ready',
  'loop',
  'lazy',
  'deferred',
  'concurrent-good',
  'concurrent-broken',
  'routes',
  'sweep',
  'norow',
  'geo-sweep',
  'empty-default',
]
// A demo panel: each route renders `page` under the preview's Ravand panel (see mini-panel.tsx).
const panelDemo = (
  declarations: string,
  routes: [path: string, title: string, component: string, menu?: boolean][],
  start: string,
) => `import { createRoute } from '@tanstack/react-router';
import { MiniPanel, panelRoute } from '../../preview/mini-panel';
import { useEffect } from 'react';
${declarations}
const routes = [${routes
  .map(
    ([path, title, component, menu = true]) =>
      `createRoute({ getParentRoute: () => panelRoute, path: '${path}', staticData: { title: '${title}'${menu ? ', menu: {}' : ''} }, component: ${component} })`,
  )
  .join(', ')}];
export default () => <MiniPanel routes={routes} start='${start}' />;`
const sweepPanel = (detail: string, list: string) =>
  panelDemo(
    `function List() { return ${list}; }
function Detail() { const id = location.pathname.split('/').pop(); ${detail} }
function Orders() { useEffect(() => { console.error('orders-console-boom'); }, []); return <div>Orders list content</div>; }`,
    [
      ['/stock/list', 'لیست', 'List'],
      ['/stock/$id', 'جزئیات', 'Detail', false],
      ['/orders/list', 'لیست سفارش', 'Orders'],
    ],
    '/stock/list',
  )
const prefix = `e2e-check-${randomUUID()}-`
const id = (name: string) => prefix + name
const url = (name: string) => `${server.origin}/demo/${id(name)}`
async function demo(name: string, source: string) {
  await mkdir(join(DEMOS_DIR, id(name)), { recursive: true })
  await writeFile(join(DEMOS_DIR, id(name), 'example.tsx'), source)
}
const good = `import { Badge } from '@bonyad/ui/badge';
export default function Example() { return <Badge>Preview works</Badge>; }`

beforeAll(async () => {
  shots = await mkdtemp(join(tmpdir(), 'sketch-check-'))
  await demo('good', good)
  await demo(
    'blank-content',
    'export default () => <div data-mini-panel data-sketch-panel-ready="1"><nav>Frame text must not count</nav><main /></div>;',
  )
  for (const [name, width] of [
    ['overflow', 600],
    ['fitting-table', 200],
  ] as const) {
    await demo(
      name,
      `export default () => <div data-slot="table-container" aria-label="Tickets" style={{width:200,overflow:'auto'}}><table style={{width:${width}}}><thead><tr><th>Ticket</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div>;`,
    )
  }
  for (const name of [
    'sticky-overflow',
    'wasted-overflow',
    'unwrapped-overflow',
    'loose-overflow',
    'unpinned-overflow',
  ]) {
    const long =
      'Long issue text that should wrap into several readable lines instead of forcing width'
    await demo(
      name,
      `export default () => <div data-slot="table-container" aria-label="Fit policy" style={{width:200,overflow:'auto'}}><table style={{width:400,tableLayout:'fixed',borderCollapse:'collapse'}}><thead><tr><th>Issue</th><th style={{position:'${name === 'unpinned-overflow' ? 'static' : 'sticky'}',right:0}}>عملیات</th></tr></thead><tbody><tr><td style={{width:200,padding:'${name === 'loose-overflow' ? 16 : 4}px',whiteSpace:'${name === 'unwrapped-overflow' ? 'nowrap' : 'normal'}'}}>${name === 'wasted-overflow' ? '1' : long}</td><td style={{width:200,position:'${name === 'unpinned-overflow' ? 'static' : 'sticky'}',right:0,padding:4}}>View issue details and customer information</td></tr></tbody></table></div>`,
    )
  }
  await demo(
    'tab-header',
    `export default () => <article><header><div data-slot="breadcrumb">Module / Page</div><h4>Page title</h4></header><div role="tablist" aria-label="Module"><button role="tab">List</button></div><p>List content</p></article>`,
  )
  await demo(
    'vertical-scroll',
    `export default () => <div style={{height:1200}}>Long detail content</div>`,
  )
  // Keep the broken demo present during the initial dependency scan.
  await demo('syntax', 'export default () => <div>')
  await demo(
    'render',
    `export default function Example() { throw new Error('kaboom'); }`,
  )
  await demo(
    'console',
    `import { useEffect } from 'react';
export default function Example() { useEffect(() => console.error('bad thing'), []); return <div>Console error</div>; }`,
  )
  await demo(
    'missing',
    `import Missing from './does-not-exist'; export default Missing;`,
  )
  await demo(
    'never-ready',
    `throw new Promise(() => {}); export default function Example() { return <div />; }`,
  )
  await demo(
    'loop',
    `export default function Example() { while (true) {} return <div />; }`,
  )
  await demo(
    'lazy',
    `import { lazy, Suspense } from 'react';
const Never = lazy(() => new Promise(() => {}));
export default function Example() { return <Suspense fallback={<div>forever loading</div>}><Never /></Suspense>; }`,
  )
  await demo(
    'deferred',
    `import { useEffect, useState } from 'react';
export default function Example() {
  const [bad, setBad] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setBad(true), 1000); return () => clearTimeout(timer); }, []);
  if (bad) throw new Error('deferred-render-boom');
  return <div>will throw</div>;
}`,
  )
  await demo('concurrent-good', good)
  await demo(
    'concurrent-broken',
    `import Missing from './concurrent-missing'; export default Missing;`,
  )
  await demo(
    'routes',
    panelDemo(
      '',
      [
        ['/stock/list', 'لیست', '() => <div>Stock list content</div>'],
        [
          '/stock/$id',
          'جزئیات',
          '() => <div>Stock detail content</div>',
          false,
        ],
        ['/orders/list', 'لیست سفارش', '() => <div>Orders list content</div>'],
      ],
      '/stock/list',
    ),
  )
  await demo(
    'sweep',
    sweepPanel(
      "if (id === '7') throw new Error('detail-seven-crashed'); return <div>Detail {id} content</div>;",
      "<div>Stock list content <a href={location.pathname.replace(/list$/, '7')}>open seven</a></div>",
    ),
  )
  await demo(
    'norow',
    sweepPanel('return null;', '<div>Stock list content</div>'),
  )
  await demo(
    'geo-sweep',
    sweepPanel(
      'return <div>Detail {id} content</div>;',
      "<main><button data-slot=\"button\" style={{width:18,wordBreak:'break-all',whiteSpace:'normal',padding:0}}>مشاهده</button></main>",
    ),
  )
  await demo(
    'panel',
    panelDemo(
      "function Coupons(): never { throw new Error('panel-kaboom'); }",
      [['/coupons', 'کوپن‌ها', 'Coupons']],
      '/coupons',
    ),
  )
  server = await startPreviewServer(e2ePort(6032))
})
afterAll(async () => {
  await closeBrowser()
  await server?.close()
  await Promise.all(sessions.map((name) => cleanupSession(id(name))))
  if (shots) await rm(shots, { force: true, recursive: true })
})
test('readiness consumes marker presence, not selector-ready messages or outer readiness alone', async () => {
  const pages: Record<
    string,
    { body: string; timedOut: boolean; empty?: boolean; runtime?: string[] }
  > = {
    '/ready': {
      body: '<body data-sketch-ready="0"><p>Ready content</p></body>',
      timedOut: false,
    },
    '/selector-ready': {
      body: '<body><p>Not content-ready</p><script>postMessage({type:"sketch:ready"}, "*")</script></body>',
      timedOut: true,
    },
    '/loading': {
      body: '<body data-sketch-ready><p data-sketch-loading>Still loading</p></body>',
      timedOut: true,
    },
    '/pending': {
      body: '<body data-sketch-ready><p>Nested suspense</p><script>window.__sketchSuspense.pending = true</script></body>',
      timedOut: true,
    },
    '/panel-loading': {
      body: '<body data-sketch-ready><div data-mini-panel><main>Panel pending</main></div></body>',
      timedOut: true,
    },
    '/panel-ready': {
      body: '<body data-sketch-ready><div data-mini-panel data-sketch-panel-ready><main>Panel content</main></div></body>',
      timedOut: false,
    },
    '/empty': {
      body: '<body><div data-sketch-empty>No example</div></body>',
      timedOut: false,
      empty: true,
    },
    '/error': {
      body: '<body><pre data-sketch-error>contract crash</pre></body>',
      timedOut: false,
      runtime: ['contract crash'],
    },
  }
  const fixture = createServer((request, response) => {
    response.setHeader('Content-Type', 'text/html')
    response.end(pages[request.url ?? '']?.body ?? '')
  })
  await new Promise<void>((resolve, reject) => {
    fixture.once('error', reject)
    fixture.listen(e2ePort(6069), '127.0.0.1', resolve)
  })
  try {
    for (const [path, expected] of Object.entries(pages)) {
      const report = await checkPreview(
        `http://127.0.0.1:${e2ePort(6069)}${path}`,
        {
          timeoutMs: 1200,
          settleMs: 50,
        },
      )
      // The path names the failing case in the diff.
      expect({
        path,
        timedOut: report.timedOut,
        empty: report.empty,
        runtimeErrors: report.runtimeErrors,
      }).toEqual({
        path,
        timedOut: expected.timedOut,
        empty: expected.empty ?? false,
        runtimeErrors: expected.runtime ?? [],
      })
    }
  } finally {
    await new Promise<void>((resolve, reject) =>
      fixture.close((error) => (error ? reject(error) : resolve())),
    )
  }
})

test('a good demo passes', async () => {
  expect(await checkPreview(url('good'))).toMatchObject({
    ok: true,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
    timedOut: false,
    empty: false,
  })
})
test('reports a syntax error from the overlay', async () => {
  const report = await checkPreview(url('syntax'))
  expect(report.ok).toBe(false)
  expect(report.buildErrors[0]).toBeTruthy()
})
test('reports a render error from the ErrorBoundary', async () => {
  const report = await checkPreview(url('render'))
  expect(report.ok).toBe(false)
  expect(report.runtimeErrors.join('\n')).toContain('kaboom')
})
test('reports console.error', async () => {
  const report = await checkPreview(url('console'))
  expect(report.ok).toBe(false)
  expect(report.consoleErrors).toContain('bad thing')
})
test('reports an empty demo', async () => {
  const report = await checkPreview(url('empty'))
  expect(report.empty).toBe(true)
  expect(report.ok).toBe(false)
})
test('reports a routed page that throws inside MiniPanel', async () => {
  const report = await checkPreview(url('panel'))
  expect(report.ok).toBe(false)
  expect(report.runtimeErrors.join('\n')).toContain('panel-kaboom')
})
test('a check names the route it loaded and the panel routes it did not visit', async () => {
  const report = await checkPreview(url('routes'))
  expect(report.ok).toBe(true)
  expect(report.route).toBe('/stock/list')
  expect(report.unchecked).toEqual(['/stock/$id', '/orders/list'])
  expect(
    await checkedReport(id('routes'), {
      demoOf: () => join(DEMOS_DIR, id('routes')),
      check: async () => report,
    }),
  ).toContain('checked /stock/list only; not checked: /stock/$id, /orders/list')
  expect((await checkPreview(url('good'))).route).toBeUndefined()
})
test('a sweep gives each route its own verdict and errors, reaching a detail through a list link', async () => {
  const report = await sweepPreview(url('sweep'))
  expect(report.ok).toBe(false)
  expect(report.routes?.map((route) => [route.path, route.ok])).toEqual([
    ['/stock/list', true],
    ['/orders/list', false],
    ['/stock/7', false],
  ])
  const [list, orders, detail] = report.routes!
  expect(list!.errors).toEqual([])
  expect(detail!.errors.join('\n')).toContain('detail-seven-crashed')
  expect(detail!.errors.join('\n')).not.toContain('orders-console-boom')
  expect(orders!.errors).toEqual([
    expect.stringContaining('orders-console-boom'),
  ])
  expect(report.consoleErrors.join('\n')).toContain('orders-console-boom')
  expect(report.runtimeErrors.join('\n')).toContain('detail-seven-crashed')
  expect(report.route).toBe('/stock/list')
  expect(report.unchecked).toEqual([])
  const text = await checkedReport(id('sweep'), {
    demoOf: () => join(DEMOS_DIR, id('sweep')),
    check: async () => report,
  })
  expect(text).toContain('preview: errors on 2 of 3 routes.')
  expect(text).toContain('/stock/list')
  expect(text).toMatch(
    /\/stock\/7[^\n]*: \d errors?\n {2}- [^\n]*detail-seven-crashed/,
  )
})
test('a sweep of a healthy panel is green on every route, and a demo without routes stays one page', async () => {
  const report = await sweepPreview(url('routes'))
  expect(report.ok).toBe(true)
  expect(report.routes?.map((route) => route.path)).toEqual([
    '/stock/list',
    '/orders/list',
    '/stock/1',
  ])
  expect(report.routes?.every((route) => route.ok)).toBe(true)
  const plain = await sweepPreview(url('good'))
  expect(plain.ok).toBe(true)
  expect(plain.routes).toBeUndefined()
})
test('a sweep reports a geometry error on the route that has it, and nowhere else', async () => {
  const report = await sweepPreview(url('geo-sweep'))
  const [list, orders] = report.routes!
  expect(list!.path).toBe('/stock/list')
  expect(list!.errors).toEqual([
    expect.stringMatching(/^layout: .*breaks inside the word/),
  ])
  expect(orders!.errors.join('\n')).not.toContain('layout:')
})
test('a detail page with no mock row is reported as information, not as an error', async () => {
  const report = await sweepPreview(url('norow'))
  const detail = report.routes?.find((route) => route.note)
  expect(detail).toMatchObject({ ok: true, errors: [] })
  expect(detail?.note).toContain('no mock row for /stock/$id')
  expect(report.runtimeErrors.join('\n')).not.toContain('Blank preview')
})
test('a check and a screenshot can load a named route', async () => {
  const report = await checkPreview(url('routes'), { route: '/orders/list' })
  expect(report.route).toBe('/orders/list')
  expect(report.unchecked).toEqual(['/stock/list', '/stock/$id'])
  const shot = await capturePreview(url('routes'), join(shots, 'route.png'), {
    route: '/orders/list',
  })
  expect(shot.report.route).toBe('/orders/list')
  expect(shot.pngs[0]!.byteLength).toBeGreaterThan(0)
})
test('retries a Vite optimize reload', async () => {
  await demo(
    'optimize',
    `import remarkGfm from 'remark-gfm';
export default function Example() { return <div>{typeof remarkGfm}</div>; }`,
  )
  const report = await checkPreview(url('optimize'))
  expect(report).toMatchObject({
    ok: true,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
    timedOut: false,
    empty: false,
  })
})
test('reports a missing import as a build failure', async () => {
  const report = await checkPreview(url('missing'))
  expect(report.ok).toBe(false)
  expect(report.buildErrors.join('\n')).toContain('does-not-exist')
})
test('reports a page that never finishes loading as timed out', async () => {
  const report = await checkPreview(url('never-ready'), {
    timeoutMs: 1200,
    settleMs: 50,
  })
  expect(report.ok).toBe(false)
  expect(report.timedOut).toBe(true)
})
test('bounds an infinite render by the total budget and releases its context', async () => {
  const started = Date.now()
  let watchdog: ReturnType<typeof setTimeout> | undefined
  try {
    const report = await Promise.race([
      checkPreview(url('loop'), { timeoutMs: 1200, settleMs: 50 }),
      new Promise<never>((_, reject) => {
        watchdog = setTimeout(
          () => reject(new Error('check exceeded watchdog')),
          3000,
        )
      }),
    ])
    expect(report.timedOut).toBe(true)
    expect(report.ok).toBe(false)
    expect(Date.now() - started).toBeLessThan(2000)
  } catch (error) {
    await closeBrowser()
    throw error
  } finally {
    clearTimeout(watchdog)
  }
  expect((await checkPreview(url('good'), { settleMs: 50 })).ok).toBe(true)
})
test('a never-resolving nested lazy import times out', async () => {
  const report = await checkPreview(url('lazy'), {
    timeoutMs: 2000,
    settleMs: 50,
  })
  expect(report.ok).toBe(false)
  expect(report.timedOut).toBe(true)
})
test('the default settle window catches a one-second deferred render error', async () => {
  const report = await checkPreview(url('deferred'))
  expect(report.ok).toBe(false)
  expect(report.runtimeErrors.join('\n')).toContain('deferred-render-boom')
})
test('three concurrent checks attribute broadcast build errors only to their demo', async () => {
  const [healthy, otherHealthy, broken] = await Promise.all([
    checkPreview(url('good')),
    checkPreview(url('concurrent-good')),
    checkPreview(url('concurrent-broken')),
  ])
  expect(healthy).toMatchObject({
    ok: true,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
    timedOut: false,
    empty: false,
  })
  expect(otherHealthy).toMatchObject({
    ...healthy,
    firstScreen: { ...healthy.firstScreen, path: expect.any(String) },
  })
  expect(broken.ok).toBe(false)
  expect(broken.buildErrors.join('\n')).toContain('concurrent-missing')
})
test('screenshot is a 1440x900 PNG', async () => {
  const file = join(shots, 'preview.png')
  const buffer = await screenshotPreview(url('good'), file)
  expect(buffer.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  )
  expect(buffer.readUInt32BE(16)).toBe(1440)
  expect(buffer.readUInt32BE(20)).toBe(900)
  expect(await readFile(file)).toEqual(buffer)
})

test('check_preview fails a blank MiniPanel even when its frame is ready', async () => {
  const report = await checkPreview(url('blank-content'))
  expect(report.ok).toBe(false)
  expect(report.runtimeErrors.join(' ')).toContain('Blank preview')
})
test('overflow without an actions column is information, not a sticky-actions error', async () => {
  const report = await checkPreview(url('overflow'))
  expect(report.ok).toBe(true)
  expect(report.runtimeErrors).toEqual([])
  expect(report.info?.join(' ')).toContain(
    'Horizontal overflow in Tickets: scrollWidth 600px > clientWidth 200px',
  )
  expect(report.info?.join(' ')).toContain('no actions column')
  expect((await checkPreview(url('fitting-table'))).ok).toBe(true)
})

test('overflow policy permits fitted sticky tables with an info note and reports first-screen scroll', async () => {
  const report = await checkPreview(url('sticky-overflow'))
  expect(report).toMatchObject({ ok: true })
  expect(report.info?.join(' ')).toContain('No cheap missed-fit signal')
  expect(report.firstScreen).toMatchObject({
    viewportHeight: 900,
    verticalScroll: expect.any(Boolean),
  })
})
test('overflow policy does not suggest narrowing columns from short cell text', async () => {
  const report = await checkPreview(url('wasted-overflow'))
  expect(report).toMatchObject({ ok: true })
  expect(report.info?.join(' ')).toContain('No cheap missed-fit signal')
  expect(report.runtimeErrors.join(' ')).not.toContain(
    'tighten wasted column widths',
  )
})
test.each([
  ['unwrapped-overflow', 'wrap long text'],
  ['loose-overflow', 'use compact density'],
  ['unpinned-overflow', 'must always be sticky'],
])('overflow policy rejects %s', async (name, message) => {
  const report = await checkPreview(url(name))
  expect(report.ok).toBe(false)
  expect(report.runtimeErrors.join(' ')).toContain(message)
})

test('TabLayout frame checks breadcrumbs and module title across the rendered route', async () => {
  const report = await checkPreview(url('tab-header'))
  expect(report.runtimeErrors.join(' ')).toContain(
    'must not render breadcrumbs',
  )
  expect(report.runtimeErrors.join(' ')).toContain('module name «Module»')
})
test('vertical scroll is reported as information, not an automatic failure', async () => {
  const report = await checkPreview(url('vertical-scroll'))
  expect(report.ok).toBe(true)
  expect(report.firstScreen?.verticalScroll).toBe(true)
  expect(report.info?.join(' ')).toContain('vertical scroll: true')
})

test('an empty default view is an error; data, a dialog or a bare form is not', async () => {
  const name = 'empty-default'
  const table = (rows: string) =>
    `<div data-slot="table-container"><table><thead><tr><th>Ticket</th></tr></thead><tbody>${rows}</tbody></table></div>`
  const kpi = `<div style={{ fontSize: 28 }}>—</div>`
  await demo(
    name,
    `export default () => <main>${kpi}${table('<tr><td>موردی برای نمایش نمی باشد.</td></tr>')}</main>;`,
  )
  const empty = await checkPreview(url(name))
  expect(empty).toMatchObject({
    runtimeErrors: [
      expect.stringContaining('design: the default view is empty'),
    ],
  })
  await demo(
    name,
    `export default () => <main>${kpi}${table('<tr><td>1</td></tr>')}</main>;`,
  )
  expect((await checkPreview(url(name))).runtimeErrors).toEqual([])
  await demo(
    name,
    `export default () => <main>${kpi}<form><input /></form></main>;`,
  )
  expect((await checkPreview(url(name))).runtimeErrors).toEqual([])
  await demo(
    name,
    `export default () => <main><p>text</p><div role="dialog">${table('<tr><td>موردی برای نمایش نمی باشد.</td></tr>')}</div></main>;`,
  )
  expect((await checkPreview(url(name))).runtimeErrors).toEqual([])
})

test('a button that breaks per letter is an error', async () => {
  const name = 'letters'
  sessions.push(name)
  const source = `export default () => <main><button data-slot="button" style={{width:18,wordBreak:'break-all',whiteSpace:'normal',padding:0}}>مشاهده</button></main>;`
  await demo(name, source)
  const report = await checkPreview(url(name))
  expect(report.ok).toBe(false)
  expect(report.runtimeErrors).toEqual([
    expect.stringMatching(/^layout: .*breaks inside the word/),
  ])
  const text = await checkedReport(id(name), {
    demoOf: () => join(DEMOS_DIR, id(name)),
    check: async () => report,
  })
  expect(text).toContain('preview: errors.')
  expect(text).toContain('breaks inside the word')
})

test('a demo without a start page opens on its first menu page', async () => {
  const name = 'first-page'
  sessions.push(name)
  await demo(
    name,
    panelDemo(
      'const List = () => <h1>Stock list</h1>; const Detail = () => <h1>Detail</h1>;',
      [
        ['/stock/$id', 'Detail', 'Detail', false],
        ['/stock/list', 'List', 'List'],
      ],
      '/',
    ),
  )
  const report = await checkPreview(url(name), { view: true })
  expect(report).toMatchObject({ ok: true })
  expect(JSON.stringify(report)).toContain('Stock list')
})

test.each([
  ['open', 'Dialog', 'dialog', 'Edit order ORD-1042'],
  ['confirm', 'AlertDialog', 'alert-dialog', 'Cancel order ORD-1042?'],
  ['closed', 'Dialog', 'dialog', 'Edit order ORD-1042'],
] as const)(
  'check_preview captures the %s Orders view',
  async (state, component, module, title) => {
    const name = `orders-${state}`
    sessions.push(name)
    await demo(
      name,
      panelDemo(
        `import { ${component}, ${component}Content, ${component}Title, ${component}Description } from '@bonyad/ui/${module}';
function Orders() {
  return <>
    <p>Orders ready for review</p>
    <div data-slot="table-container">
      <table><thead><tr><th>Order number</th></tr></thead><tbody><tr><td>ORD-1042</td></tr></tbody></table>
    </div>
    <dialog>Closed dialog content</dialog>
    <${component} defaultOpen={${state !== 'closed'}}>
      <${component}Content>
        <${component}Title>${title}</${component}Title>
        <${component}Description>Order note for this dialog</${component}Description>
      </${component}Content>
    </${component}>
  </>;
}`,
        [['/orders', 'Orders', 'Orders']],
        '/orders',
      ),
    )

    const report = await checkPreview(url(name), { view: true })
    expect(report).toMatchObject({ ok: true, view: { tables: [{ rows: 1 }] } })
    const snapshot = report.view!.snapshot
    const role = state === 'confirm' ? 'alertdialog' : 'dialog'
    expect(snapshot).not.toContain('Closed dialog content')
    expect(snapshot).toContain(
      state === 'closed' ? 'Orders ready for review' : `${role} "${title}"`,
    )
    expect(snapshot.includes('Order note for this dialog')).toBe(
      state !== 'closed',
    )
  },
)

test('retries optimizer signals, keeps real errors after retry, and fails when retries run out', async () => {
  await server.close()
  try {
    const listeners = execFileSync(
      'lsof',
      [`-iTCP:${e2ePort(6032)}`, '-sTCP:LISTEN'],
      {
        encoding: 'utf8',
      },
    )
    if (listeners.trim()) throw new Error(`port ${e2ePort(6032)} is in use`)
  } catch (error) {
    if (!(
      error &&
      typeof error === 'object' &&
      'status' in error &&
      error.status === 1
    ))
      throw error
  }
  const visits = new Map<string, number>()
  const fixture = createServer((request, response) => {
    const path = request.url ?? '/'
    if (path === '/outdated.js') {
      response.writeHead(504, 'Outdated Optimize Dep')
      response.end('Outdated Optimize Dep')
      return
    }
    const visit = (visits.get(path) ?? 0) + 1
    visits.set(path, visit)
    response.setHeader('Content-Type', 'text/html')
    const signal = path === '/exhaust' || visit === 1
    response.end(`<body data-sketch-ready>Optimizer fixture content<script>
      ${
        signal
          ? path === '/504'
            ? "fetch('/outdated.js');"
            : "console.log('[vite] optimized dependencies changed. reloading'); console.error('discard this transient error');"
          : path === '/broken'
            ? "document.body.innerHTML = '<pre data-sketch-error>real failure after retry</pre>';"
            : ''
      }
    </script></body>`)
  })
  await new Promise<void>((resolve, reject) => {
    fixture.once('error', reject)
    fixture.listen(e2ePort(6032), '127.0.0.1', resolve)
  })
  try {
    for (const path of ['/504', '/reload']) {
      expect(
        (
          await checkPreview(`http://127.0.0.1:${e2ePort(6032)}${path}`, {
            settleMs: 100,
          })
        ).ok,
      ).toBe(true)
      expect(visits.get(path)).toBe(2)
    }
    const broken = await checkPreview(
      `http://127.0.0.1:${e2ePort(6032)}/broken`,
      {
        settleMs: 100,
      },
    )
    expect(broken.ok).toBe(false)
    expect(broken.runtimeErrors).toContain('real failure after retry')
    expect(broken.consoleErrors).toEqual([])
    const exhausted = await checkPreview(
      `http://127.0.0.1:${e2ePort(6032)}/exhaust`,
      {
        settleMs: 100,
      },
    )
    expect(exhausted.ok).toBe(false)
    expect(exhausted.buildErrors.join(' ')).toContain('2 retries')
    expect(visits.get('/exhaust')).toBe(3)
  } finally {
    await new Promise<void>((resolve, reject) =>
      fixture.close((error) => (error ? reject(error) : resolve())),
    )
  }
})
