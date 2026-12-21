import type { PreviewReport } from '../../shared/protocol.ts'

import { expect, test } from 'vitest'

import { reportErrors } from '../../server/preview/error-text.ts'
import {
  ERROR_REMINDER,
  formatReport,
  reportErrorLines,
} from '../../server/preview/report.ts'

const ok: PreviewReport = {
  ok: true,
  buildErrors: [],
  runtimeErrors: [],
  consoleErrors: [],
  timedOut: false,
  empty: false,
}
test('the first line of every error is unchanged', async () => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { checkedReport } =
    await import('../../server/tools/preview-feedback.ts')
  const root = await mkdtemp(join(tmpdir(), 'sketch-fix-hints-'))
  const demo = join(root, 'demos/chat')
  try {
    await mkdir(join(demo, 'files'), { recursive: true })
    await writeFile(
      join(demo, 'files/Tickets.tsx'),
      'export const Tickets = () => null;',
    )
    const report = {
      ...ok,
      ok: false,
      buildErrors: [
        'Failed to resolve import "./Ticktes" from "files/List.tsx"',
      ],
      runtimeErrors: [
        'ReferenceError: columns is not defined\n    at Tickets (/app/demos/chat/files/Tickets.tsx:12:4)',
      ],
      consoleErrors: [
        'an unrelated warning',
        "design: example.tsx: import './new-routes' is not allowed or does not resolve inside the demo; use an allowed preview package or a relative demo file.",
      ],
    }
    const original = structuredClone(report)
    const text = await checkedReport('chat', {
      demoOf: () => demo,
      check: async () => report,
    })
    expect(text).toContain(
      `- ${report.buildErrors[0]}\nclosest existing path: files/Tickets.tsx`,
    )
    expect(text).toContain(
      '- ReferenceError: columns is not defined\ncolumns is used but not declared or imported in files/Tickets.tsx; define it or import it',
    )
    expect(text).toContain('- an unrelated warning')
    expect(text).toContain(
      `- ${report.consoleErrors[1]!.replace('design: ', '')}\nwrite new-routes before the file that imports it`,
    )
    expect(report).toEqual(original)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('check_preview view returns the snapshot and table facts', () => {
  const text = formatReport({
    ...ok,
    view: {
      snapshot: '- table:\n  - row:\n    - cell "عنوان 1"',
      tables: [
        {
          headers: [{ text: 'عنوان', cut: true }],
          rows: 8,
          horizontalScroll: true,
        },
      ],
    },
  })
  expect(text).toContain('view:\n')
  expect(text).toContain(
    'headers: «عنوان» [cut]; rows: 8; horizontal scroll: true',
  )
  expect(text).toContain('- cell "عنوان 1"')
})

test('check_preview without view adds no view section', () => {
  expect(formatReport(ok)).not.toMatch(/^view:/m)
})

test('ok report formats as one line', () => {
  expect(formatReport(ok)).toBe('preview: OK, no errors.')
})
test('failing report lists each error under its kind and ends with the reminder', () => {
  const text = formatReport({
    ...ok,
    ok: false,
    buildErrors: ['x is not exported'],
    runtimeErrors: ['crash'],
    consoleErrors: ['Warning: y'],
  })
  expect(text).toContain('build errors:\n- x is not exported')
  expect(text).toContain('runtime errors:\n- crash')
  expect(text).toContain('console errors:\n- Warning: y')
  expect(text.endsWith(ERROR_REMINDER)).toBe(true)
})
test('empty and timed-out reports say so', () => {
  expect(formatReport({ ...ok, ok: false, empty: true })).toContain(
    'the demo has no example.tsx yet',
  )
  expect(formatReport({ ...ok, ok: false, timedOut: true })).toContain(
    'the preview did not finish loading within 15 s',
  )
})
test('reportErrors returns build, runtime and console errors in order', () => {
  expect(
    reportErrors({
      ...ok,
      ok: false,
      buildErrors: ['build'],
      runtimeErrors: ['runtime'],
      consoleErrors: ['console'],
    }),
  ).toEqual(['build', 'runtime', 'console'])
})
test('each error is cut to 2000 chars', () => {
  const report = {
    ...ok,
    ok: false,
    buildErrors: ['b'.repeat(2100)],
    runtimeErrors: ['r'.repeat(2100)],
    consoleErrors: ['c'.repeat(2100)],
  }
  expect(reportErrors(report).map((error) => error.length)).toEqual([
    2000, 2000, 2000,
  ])
  const text = formatReport(report)
  for (const letter of ['b', 'r', 'c']) {
    expect(text).toContain(letter.repeat(2000))
    expect(text).not.toContain(letter.repeat(2001))
  }
})

test('design-only findings fail the preview with the reminder, and list under design', () => {
  const text = formatReport({
    ...ok,
    ok: false,
    buildErrors: ['design: files/A.tsx: use SectionBox'],
  })
  expect(text).toContain('preview: errors.')
  expect(text).not.toContain('OK, no errors')
  expect(text).toContain('design:\n- files/A.tsx: use SectionBox')
  expect(text).not.toContain('build errors:')
  expect(text).toContain(ERROR_REMINDER)
  const mixed = formatReport({
    ...ok,
    ok: false,
    buildErrors: ['broken import', 'design: files/A.tsx: use SectionBox'],
  })
  expect(mixed).toContain('build errors:\n- broken import')
  expect(mixed.indexOf('design:')).toBeGreaterThan(
    mixed.indexOf(ERROR_REMINDER),
  )
})

test('duplicate errors across categories are reported once, without Vite stack noise', () => {
  const report = {
    ...ok,
    ok: false,
    buildErrors: [
      'missing export\n    at TransformPluginContext.transform (/app/node_modules/vite/dist/node.js:1:1)',
    ],
    runtimeErrors: ['missing export\n    at loadModule (/app/files/A.tsx:1:1)'],
    consoleErrors: [
      'missing export',
      'design: files/A.tsx: use SectionBox',
      'design: files/A.tsx: use SectionBox',
    ],
  }
  expect(reportErrors(report)).toEqual([
    'missing export',
    'design: files/A.tsx: use SectionBox',
  ])
  const text = formatReport(report)
  expect(text.match(/missing export/g)).toHaveLength(1)
  expect(text.match(/use SectionBox/g)).toHaveLength(1)
  expect(text).not.toMatch(/node_modules|TransformPluginContext|loadModule/)
})

test('complete mixed report preserves cleaning, category order, notes and design tail', () => {
  const report = {
    ...ok,
    ok: false,
    empty: true,
    timedOut: true,
    buildErrors: [
      '[vite] missing export\n    at loader (file:1:1)\n  ^^^',
      'design: files/A.tsx: inherited',
    ],
    runtimeErrors: [
      'missing export',
      'files/B.tsx: crash',
      'design: files/A.tsx: added',
    ],
    consoleErrors: [
      'files/B.tsx: crash',
      'warning',
      'design: files/A.tsx: inherited',
    ],
    info: ['first note', 'second note'],
  }
  expect(reportErrors(report)).toMatchInlineSnapshot(`
    [
      "missing export",
      "design: files/A.tsx: inherited",
      "files/B.tsx: crash",
      "design: files/A.tsx: added",
      "warning",
    ]
  `)
  expect(formatReport(report)).toMatchInlineSnapshot(`
    "preview: errors.
    the demo has no example.tsx yet
    the preview did not finish loading within 15 s
    build errors:
    - missing export
    runtime errors:
    - files/B.tsx: crash
    console errors:
    - warning
    info: first note
    info: second note
    The preview has errors. Fix them before you end the turn; a turn may not end while the preview is broken.
    design:
    - files/A.tsx: inherited
    - files/A.tsx: added"
  `)
  expect(
    formatReport({ ...ok, buildErrors: ['design: files/A.tsx: inherited'] }),
  ).toMatchInlineSnapshot(`
    "preview: OK, no errors.
    design:
    - files/A.tsx: inherited"
  `)
})

test('a single-route report says which route it checked and which it did not', () => {
  const text = formatReport({
    ...ok,
    route: '/stock/list',
    unchecked: ['/stock/$id', '/orders/list'],
  })
  expect(text).toBe(
    'preview: OK, no errors.\nchecked /stock/list only; not checked: /stock/$id, /orders/list. Call check_preview without a route to check them all.',
  )
  expect(formatReport({ ...ok, route: '/stock/list', unchecked: [] })).toBe(
    'preview: OK, no errors.',
  )
})

const swept: PreviewReport = {
  ...ok,
  ok: false,
  runtimeErrors: ['detail crashed', 'design: files/A.tsx: lint'],
  consoleErrors: ['orders boom'],
  routes: [
    { path: '/stock/list', title: 'لیست', ok: true, errors: [] },
    { path: '/stock/7', ok: false, errors: ['detail crashed'] },
    {
      path: '/stock/9',
      ok: true,
      errors: [],
      note: 'no mock row for /stock/$id',
    },
    { path: '/orders/list', ok: false, errors: ['orders boom'] },
  ],
  unchecked: ['/reports/list'],
}

test('a sweep prints one block per route, the errors under their route, and what was not checked', () => {
  const text = formatReport(swept)
  expect(text.split('\n')).toEqual([
    'preview: errors on 2 of 4 routes.',
    '/stock/list «لیست»: OK',
    '/stock/7: 1 error',
    '  - detail crashed',
    '/stock/9: no mock row for /stock/$id',
    '/orders/list: 1 error',
    '  - orders boom',
    'not checked: /reports/list; pass route to check one',
    ERROR_REMINDER,
    'design:',
    '- files/A.tsx: lint',
  ])
})

test('a green sweep lists each route as OK', () => {
  const text = formatReport({
    ...ok,
    routes: [
      { path: '/a', ok: true, errors: [] },
      { path: '/b', ok: true, errors: [] },
    ],
  })
  expect(text).toBe('preview: OK, no errors.\n/a: OK\n/b: OK')
})

test('error lines of a sweep carry their route; unrouted errors stay bare', () => {
  expect(reportErrorLines(swept)).toEqual([
    '/stock/7: detail crashed',
    '/orders/list: orders boom',
    'design: files/A.tsx: lint',
  ])
  expect(reportErrorLines({ ...ok, buildErrors: ['broken'] })).toEqual([
    'broken',
  ])
})

test('a write to a file example.tsx does not import skips the browser', async () => {
  const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { writeReport } = await import('../../server/tools/preview-feedback.ts')
  const demo = await mkdtemp(join(tmpdir(), 'sketch-static-'))
  const calls: unknown[] = []
  const deps = {
    demoOf: () => demo,
    check: async (_id: string, opts?: { static?: boolean }) => {
      calls.push(opts)
      return ok
    },
  }
  try {
    await mkdir(join(demo, 'files'))
    await writeFile(join(demo, 'example.tsx'), "import './files/Page';")
    await writeFile(join(demo, 'files/Page.tsx'), 'export {};')
    await writeFile(join(demo, 'files/Leaf.tsx'), 'export {};')
    expect(await writeReport('chat', deps, 'files/Leaf.tsx')).toBe(
      'preview: not mounted yet; checked statically; no lint errors.',
    )
    expect(await writeReport('chat', deps, 'files/Page.tsx')).toBe(
      'preview: OK, no errors.',
    )
    expect(await writeReport('chat', deps)).toBe('preview: OK, no errors.')
    expect(calls).toEqual([{ static: true }, undefined, undefined])
    const red = {
      ...ok,
      ok: false,
      buildErrors: ['design: files/Leaf.tsx: bad'],
    }
    expect(
      (
        await writeReport(
          'chat',
          { ...deps, check: async () => red },
          'files/Leaf.tsx',
        )
      ).split('\n')[0],
    ).toBe('not mounted yet; checked statically.')
  } finally {
    await rm(demo, { recursive: true, force: true })
  }
})
