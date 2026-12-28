import { type Browser, chromium } from 'playwright'
import { afterAll, beforeAll, expect, test } from 'vitest'

import {
  emptyDefaultIssue,
  inspectPreviewContent,
  sparseRecordIssue,
  tableLayoutIssues,
} from '../../preview/page-health.ts'
import { browserLaunchOptions } from '../../server/env.ts'
import { introducedErrors } from '../../server/lint/provenance.ts'

// One browser for the file: a cold Chromium start on a busy CI runner can take most of a test's
// budget, so it is paid once, in hooks with their own generous timeouts (closing is slow there too).
let browser: Browser
beforeAll(async () => {
  browser = await chromium.launch(browserLaunchOptions())
}, 60_000)
afterAll(async () => {
  await browser?.close()
}, 30_000)

const table = {
  table: 'Copied table',
  rows: 1,
  columns: 1,
  clientWidth: 200,
  scrollWidth: 600,
  overflowing: true,
  hasActions: false,
  actionsSticky: false,
  opportunities: [],
  truncatedHeaders: [],
}

test('overflow does not demand sticky actions when there is no actions column', () => {
  const result = tableLayoutIssues(table)
  expect(result.errors).toEqual([])
  expect(result.info).toEqual([expect.stringContaining('no actions column')])
  expect(tableLayoutIssues({ ...table, hasActions: true }).errors).toContain(
    'Actions column in Copied table must always be sticky.',
  )
})

test('overflow issues from the baseline are exempt; a newly unpinned action column is not', () => {
  const original = { ...table, opportunities: ['wrap long text'] }
  const baseline = tableLayoutIssues(original).errors
  expect(
    introducedErrors(tableLayoutIssues(original).errors, baseline),
  ).toEqual([])
  expect(
    introducedErrors(
      tableLayoutIssues({ ...original, hasActions: true }).errors,
      baseline,
    ),
  ).toContain('Actions column in Copied table must always be sticky.')
})

test('the report counts tables, rows, columns, charts, forms and empty states', async () => {
  const page = await browser.newPage()
  try {
    await page.setContent(`<body>
      <div data-slot="table-container"><table>
        <thead><tr><th>Name</th><th>Status</th><th hidden>Hidden</th></tr>
        <tr><th>Filter</th><th>Filter</th></tr></thead>
        <tbody><tr><td>First</td><td>Open</td></tr><tr><td>Second</td><td>Closed</td></tr>
        <tr hidden><td>Hidden row</td></tr></tbody>
      </table></div>
      <div data-slot="table-container"><table><thead><tr><th>Name</th></tr></thead>
        <tbody><tr><td colspan="1">موردی برای نمایش نمی باشد.</td></tr></tbody></table></div>
      <div data-slot="table-container"><table><thead><tr><th>Name</th></tr></thead>
        <tbody><tr><td>موردی یافت نشد.</td></tr></tbody></table></div>
      <div hidden data-slot="table-container"><table><tbody><tr><td>Hidden</td></tr></tbody></table></div>
      <div class="ts-chart-host" style="width:100px;height:100px"></div>
      <div hidden class="ts-chart-host"></div>
      <form><input /></form><form hidden><input /></form>
    </body>`)
    const health = await page.evaluate(inspectPreviewContent)
    expect(
      health.tables.map(({ rows, columns }) => ({ rows, columns })),
    ).toEqual([
      { rows: 2, columns: 2 },
      { rows: 0, columns: 1 },
      { rows: 0, columns: 1 },
    ])
    expect(health).toMatchObject({ charts: 1, forms: 1, emptyStates: 2 })
  } finally {
    await page.close()
  }
}, 15_000)

test('controls that do not fit their table cell are reported', async () => {
  const page = await browser.newPage()
  try {
    const issues = async (width: string) => {
      await page.setContent(`<main dir="rtl"><div data-slot="table-container"><table style="${width}">
        <thead><tr><th>Name</th><th>Actions</th></tr></thead>
        <tbody><tr><td>First</td><td><div style="display:flex;justify-content:flex-end">
          <button style="width:40px;flex-shrink:0">a</button><button style="width:40px;flex-shrink:0">b</button>
        </div></td></tr></tbody></table></div></main>`)
      return (await page.evaluate(inspectPreviewContent)).frameIssues
    }
    expect(await issues('table-layout:fixed;width:120px')).toEqual([
      expect.stringMatching(
        /^Controls in column «Actions» do not fit their cell/,
      ),
    ])
    expect(await issues('')).toEqual([])
  } finally {
    await page.close()
  }
}, 15_000)

const surfaces = {
  tables: 1,
  tablesWithRows: 0,
  charts: 1,
  chartsWithMarks: 0,
  emptyTexts: 1,
  kpiEmpty: 3,
  kpiFilled: 0,
  loading: false,
}

test('a default view with only empty tables, charts and KPI dashes is an error that names the fix', () => {
  expect(emptyDefaultIssue(surfaces)).toMatch(
    /^design: the default view is empty.*last 30 days/,
  )
  expect(emptyDefaultIssue({ ...surfaces, tablesWithRows: 1 })).toBeUndefined()
  expect(emptyDefaultIssue({ ...surfaces, chartsWithMarks: 1 })).toBeUndefined()
  expect(emptyDefaultIssue({ ...surfaces, kpiFilled: 1 })).toBeUndefined()
})

test('a page with one kind of empty surface, none, or still loading, is not an empty default', () => {
  const none = { ...surfaces, tables: 0, charts: 0, emptyTexts: 0 }
  expect(emptyDefaultIssue(none)).toBeUndefined()
  expect(
    emptyDefaultIssue({ ...surfaces, charts: 0, emptyTexts: 0, kpiEmpty: 0 }),
  ).toBeUndefined()
  expect(emptyDefaultIssue({ ...surfaces, loading: true })).toBeUndefined()
})

test('the page counts surfaces outside dialogs: rows, chart marks, empty texts, KPI values', async () => {
  const page = await browser.newPage()
  try {
    const run = async (body: string) => {
      await page.setContent(`<main>${body}</main>`)
      return (await page.evaluate(inspectPreviewContent)).surfaces
    }
    const emptyShape = `<div style="font-size:28px">—</div><p>داده‌ای وجود ندارد</p>
      <div data-slot="table-container"><table><thead><tr><th>N</th></tr></thead><tbody><tr><td>موردی برای نمایش نمی باشد.</td></tr></tbody></table></div>
      <div class="ts-chart-host" style="width:50px;height:50px"><svg class="ts-chart"><g class="ts-chart__marks"></g></svg></div>`
    expect(await run(emptyShape)).toMatchObject({
      tables: 1,
      tablesWithRows: 0,
      charts: 1,
      chartsWithMarks: 0,
      emptyTexts: 1,
      kpiEmpty: 1,
      kpiFilled: 0,
    })
    expect(
      await run(
        `<div style="font-size:28px">۱۲</div><div class="ts-chart-host" style="width:50px;height:50px"><svg class="ts-chart"><g class="ts-chart__marks"><rect x="0" y="0" width="10" height="10"/></g></svg></div>`,
      ),
    ).toMatchObject({ kpiFilled: 1, chartsWithMarks: 1 })
    const inDialog = await run(`<div role="dialog">${emptyShape}</div>`)
    expect(inDialog).toMatchObject({
      tables: 0,
      charts: 0,
      emptyTexts: 0,
      kpiEmpty: 0,
    })
  } finally {
    await page.close()
  }
}, 15_000)

test('a record page that leaves the lower half blank is reported', async () => {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  })
  try {
    const issue = async (height: number, more = '') => {
      await page.setContent(
        `<body style="margin:0"><p style="margin:0;height:${height}px">Facts of the record</p>${more}</body>`,
      )
      return sparseRecordIssue(await page.evaluate(inspectPreviewContent))
    }
    expect(await issue(400)).toContain('ends at 400px of a 900px screen')
    expect(await issue(800)).toBeUndefined()
    expect(await issue(400, '<form><input /></form>')).toBeUndefined()
  } finally {
    await page.close()
  }
})
