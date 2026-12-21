import { randomUUID } from 'node:crypto'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { inspectPreviewContent } from '../../preview/page-health.ts'
import { introducedErrors } from '../../server/lint/provenance.ts'
import { DEMOS_DIR } from '../../server/paths.ts'
import { checkPreview, closeBrowser } from '../../server/preview/browser.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { kpiHealthFixture } from '../fixtures/kpi-health.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser } from './server.ts'

const prefix = `e2e-look-${randomUUID()}-`
let server: Awaited<ReturnType<typeof startPreviewServer>>
let cacheDir: string
let browser: Awaited<ReturnType<typeof launchBrowser>>
let page: Awaited<ReturnType<typeof browser.newPage>>
const check = (name: string) =>
  checkPreview(`${server.origin}/demo/${prefix}${name}`, { timeoutMs: 30_000 })

beforeAll(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'sketch-look-'))
  for (const name of ['pass', 'fail'])
    await cp(
      fileURLToPath(new URL(`../fixtures/look/${name}`, import.meta.url)),
      join(DEMOS_DIR, prefix + name),
      { recursive: true },
    )
  server = await startPreviewServer(e2ePort(6034), { cacheDir })
  browser = await launchBrowser()
  page = await browser.newPage()
})

afterAll(async () => {
  await browser?.close()
  await closeBrowser()
  await server?.close()
  await Promise.all(
    ['pass', 'fail'].map((name) => cleanupSession(prefix + name)),
  )
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
})

test('the fail fixture reports each of the five checks', async () => {
  const report = await check('fail')
  expect(report).toMatchObject({ timedOut: false })
  expect(report.buildErrors).toEqual([])
  expect(report.consoleErrors).toEqual([])
  // checkPreview currently puts frameIssues in runtimeErrors, not buildErrors.
  expect(report.runtimeErrors).toEqual(
    expect.arrayContaining([
      expect.stringContaining('KPI cell must not show percentages'),
      expect.stringContaining('say it in the summary instead'),
      'Table cell shows a code «issue_triage_beacon»; show its Persian label.',
      'Table cell shows a code «voucher-review-v2»; show its Persian label.',
      'Chart label «برچسب بیرون» is cut or outside its card.',
      'Chart label «ابج» is cut or outside its card.',
      expect.stringMatching(/«شماره» breaks inside the word/),
      expect.stringMatching(/«بازنشانی» breaks inside the word/),
    ]),
  )
  expect(report.ok).toBe(false)
})

test('the pass fixture reports none of them', async () => {
  const report = await check('pass')
  expect(report).toMatchObject({
    ok: true,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
  })
})

async function inspectKpis(shape: Parameters<typeof kpiHealthFixture>[0] = {}) {
  await page.setContent(kpiHealthFixture(shape))
  return (await page.evaluate(inspectPreviewContent)).frameIssues
}

const separate = 'KPI cell must not use a separate number card'
const percentage = 'KPI cell must not show percentages'
const icons = 'KPI cell must not show icons'
const coloured = 'KPI cell must not show coloured numbers'

test.each([
  {
    name: 'shared divided paper with neutral counts and a blue link',
    shape: { shared: true },
    issues: [],
  },
  {
    name: 'sibling papers without shared paper',
    shape: {},
    issues: [separate, separate],
  },
  {
    name: 'non-grid siblings',
    shape: { grid: false },
    issues: [separate, separate],
  },
  {
    name: 'layout-only wrappers',
    shape: { wrappers: true },
    issues: [separate, separate],
  },
  {
    name: 'shared paper with rounded, undivided cells',
    shape: { shared: true, divided: false },
    issues: [separate, separate],
  },
  {
    name: 'icons and coloured prominent numbers',
    shape: { shared: true, colour: true, icon: true },
    issues: [icons, coloured, icons, coloured],
  },
  {
    name: 'icons alone',
    shape: { shared: true, icon: true },
    issues: [icons, icons],
  },
  {
    name: 'coloured prominent numbers alone',
    shape: { shared: true, colour: true },
    issues: [coloured, coloured],
  },
  { name: 'single count card', shape: { count: 1 }, issues: [] },
  { name: 'hidden count cards', shape: { hidden: true }, issues: [] },
  ...['%', '٪'].flatMap((percent) => [
    {
      name: `non-grid percentages ${percent}`,
      shape: { grid: false, value: `25${percent}` },
      issues: [percentage, separate, separate],
    },
    {
      name: `single prominent percentage ${percent}`,
      shape: { count: 1, value: `25${percent}` },
      issues: [percentage],
    },
    {
      name: `hidden percentages ${percent}`,
      shape: { hidden: true, value: `25${percent}` },
      issues: [],
    },
    {
      name: `shared grid percentages ${percent}`,
      shape: { shared: true, value: `25${percent}` },
      issues: [percentage, percentage],
    },
    {
      name: `shared grid nonprominent percentages ${percent}`,
      shape: { shared: true, prominent: false, value: `25${percent}` },
      issues: [percentage, percentage],
    },
    {
      name: `nonprominent percentages without shared paper ${percent}`,
      shape: { prominent: false, value: `25${percent}` },
      issues: [],
    },
    {
      name: `single nonprominent percentage ${percent}`,
      shape: {
        shared: true,
        count: 1,
        prominent: false,
        value: `25${percent}`,
      },
      issues: [],
    },
  ]),
  {
    name: 'nonprominent count and unit cells',
    shape: { shared: true, prominent: false },
    issues: [],
  },
])('real DOM KPI health: $name', async ({ shape, issues }) => {
  expect(
    (await inspectKpis(shape)).map((issue) => issue.split(': «')[0]),
  ).toEqual(issues)
})

test('real DOM baseline KPI defects subtract, but new icons, labels and percentage cells survive', async () => {
  const baseline = await inspectKpis()
  expect(introducedErrors(await inspectKpis(), baseline)).toEqual([])
  expect(introducedErrors(await inspectKpis({ icon: true }), baseline)).toEqual(
    [
      expect.stringContaining('must not show icons'),
      expect.stringContaining('must not show icons'),
    ],
  )
  expect(
    introducedErrors(await inspectKpis({ label: 'New category' }), baseline),
  ).toEqual([
    expect.stringContaining('separate number card: «New category'),
    expect.stringContaining('separate number card: «New category'),
  ])
  const percentages = await inspectKpis({ shared: true, value: '25%' })
  expect(
    introducedErrors(
      await inspectKpis({ shared: true, value: '25%' }),
      percentages,
    ),
  ).toEqual([])
  expect(
    introducedErrors(
      await inspectKpis({ shared: true, value: '25%', count: 3 }),
      percentages,
    ),
  ).toEqual([expect.stringContaining('KPI cell must not show percentages')])
})
