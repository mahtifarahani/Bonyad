import type * as PlaywrightModule from 'playwright'
import type { Browser } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
const ids: string[] = []
beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  for (const model of ['fake-1', 'fake-2']) {
    const response = await fetch(server.origin + '/api/sessions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ model }),
    })
    const { id } = await response.json()
    ids.push(id)
  }
  await fetch(`${server.origin}/api/sessions/${ids[0]}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'BUILD' }),
  })
  for (let i = 0; i < 300; i++) {
    const m = await fetch(`${server.origin}/api/metrics/${ids[0]}`).then((r) =>
      r.json(),
    )
    if (m.turns?.[0]?.endedAt) break
    if (i === 299)
      throw new Error('Metrics setup turn did not finish after 300 polls')
    await new Promise((r) => setTimeout(r, 200))
  }
  const response = await fetch(server.origin + '/api/sessions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'fake-1' }),
  })
  ids.push((await response.json()).id)
}, 120000)
afterAll(async () => {
  try {
    await browser?.close()
  } finally {
    await server?.stop()
  }
})
async function fixtureMetrics(page: PlaywrightModule.Page) {
  const list = await fetch(server.origin + '/api/metrics').then((r) => r.json())
  const first = list.find((m: { sessionId: string }) => m.sessionId === ids[0])
  const second = list.find((m: { sessionId: string }) => m.sessionId === ids[1])
  first.timeToFirstPreviewMs = 4200
  first.errorsHit = ['Example error']
  first.errorsCleared = 1
  first.turns[0].toolCalls = { Write: 2, check_preview: 1 }
  second.timeToFirstPreviewMs = 8000
  await page.route(/\/api\/metrics(?:\/[^?]+)?(?:\?.*)?$/, async (route) => {
    const path = new URL(route.request().url()).pathname
    await route.fulfill({ json: path === '/api/metrics' ? list : first })
  })
}

test('sorting by a header reorders rows with nulls last', async () => {
  const page = await browser.newPage()
  try {
    await fixtureMetrics(page)
    await page.goto(server.origin + '/metrics')
    const rows = page.locator('tbody tr')
    await expect.poll(() => rows.count()).toBeGreaterThanOrEqual(3)
    const order = async () =>
      (
        await rows
          .locator('a')
          .evaluateAll((links) =>
            links.map((link) =>
              new URL((link as HTMLAnchorElement).href).pathname
                .split('/')
                .pop(),
            ),
          )
      ).filter((id) => ids.includes(id!))
    await page
      .getByRole('button', { name: /زمان تا اولین پیش‌نمایش سالم/ })
      .click()
    expect(await order()).toEqual([ids[0], ids[1], ids[2]])
    await page
      .getByRole('button', { name: /زمان تا اولین پیش‌نمایش سالم/ })
      .click()
    expect(await order()).toEqual([ids[1], ids[0], ids[2]])
  } finally {
    await page.close()
  }
}, 30000)

test('a row opens the detail view', async () => {
  const page = await browser.newPage()
  try {
    await fixtureMetrics(page)
    await page.goto(server.origin + '/metrics')
    const row = page
      .locator('tbody tr')
      .filter({ has: page.locator(`a[href="/metrics/${ids[0]}"]`) })
    await row.getByRole('link').click()
    await expect
      .poll(() => new URL(page.url()).pathname)
      .toBe(`/metrics/${ids[0]}`)
    await page.getByText('خطاهای دیده‌شده').waitFor()
    // The turns table (shadcn's Table); the heatmap is a table of its own.
    const turns = page.locator('[data-slot="table"] tbody tr')
    expect(await turns.count()).toBe(1)
    const turn = turns.first()
    expect(await turn.innerText()).toContain('نوشتن فایل: ۲')
    expect(await turn.innerText()).toContain('بررسی پیش‌نمایش: ۱')
    expect(await page.getByText('Example error').count()).toBe(1)
    expect(
      await page
        .locator('div')
        .filter({ has: page.getByText('خطاهای رفع‌شده', { exact: true }) })
        .filter({ hasText: '۱' })
        .count(),
    ).toBeGreaterThan(0)
    expect(
      await page
        .locator('div')
        .filter({
          has: page.getByText('زمان تا اولین پیش‌نمایش سالم', { exact: true }),
        })
        .filter({ hasText: '۴٫۲' })
        .count(),
    ).toBeGreaterThan(0)
    expect(
      await page.getByTestId('metrics-timeline').locator('[data-turn]').count(),
    ).toBe(1)
    expect(await page.getByTestId('metrics-tool-grid').innerText()).toContain(
      'نوشتن و ویرایش',
    )
  } finally {
    await page.close()
  }
}, 30000)

test('the overview summarises the sessions', async () => {
  const page = await browser.newPage()
  try {
    await fixtureMetrics(page)
    await page.goto(server.origin + '/metrics')
    await expect
      .poll(() => page.locator('tbody tr').count())
      .toBeGreaterThanOrEqual(3)
    expect(await page.getByTestId('metrics-kpi-ttfp').innerText()).toContain(
      '۶٫۱ ث',
    )
    expect(await page.getByTestId('metrics-kpi-cost').innerText()).toContain(
      'هزینه از سرویس گزارش نشده است.',
    )
    expect(
      await page
        .getByTestId('metrics-chart-ttfp')
        .locator('[data-point]')
        .count(),
    ).toBe(2)
    const tools = await page.getByTestId('metrics-chart-tools').innerText()
    expect(tools).toContain('نوشتن و ویرایش')
    expect(tools).toContain('بررسی پیش‌نمایش')
  } finally {
    await page.close()
  }
}, 30000)

test('an empty list shows no summary', async () => {
  const page = await browser.newPage()
  try {
    await page.route(/\/api\/metrics(?:\?.*)?$/, (route) =>
      route.fulfill({ json: [] }),
    )
    await page.goto(server.origin + '/metrics')
    await page.getByText('هنوز جلسه‌ای ثبت نشده است.').waitFor()
    expect(await page.getByTestId('metrics-kpis').count()).toBe(0)
    expect(await page.getByTestId('metrics-chart-ttfp').count()).toBe(0)
  } finally {
    await page.close()
  }
}, 30000)

test('console format tokens alone show the no-errors state', async () => {
  const page = await browser.newPage()
  try {
    const metrics = await fetch(`${server.origin}/api/metrics/${ids[0]}`).then(
      (r) => r.json(),
    )
    metrics.errorsHit = ['%o', ' %s ']
    await page.route(/\/api\/metrics\/[^?]+(?:\?.*)?$/, (route) =>
      route.fulfill({ json: metrics }),
    )
    await page.goto(`${server.origin}/metrics/${ids[0]}`)
    await page.getByText('خطایی ثبت نشده است.', { exact: true }).waitFor()
    expect(await page.getByText('%o', { exact: true }).count()).toBe(0)
  } finally {
    await page.close()
  }
}, 30000)

test('the selected model scopes both the table and overview', async () => {
  const page = await browser.newPage()
  try {
    await fixtureMetrics(page)
    await page.goto(server.origin + '/metrics')
    await page.getByRole('combobox', { name: 'مدل', exact: true }).click()
    await page.getByRole('option', { name: 'Fake 2', exact: true }).click()
    await expect.poll(() => page.locator('tbody tr').count()).toBe(1)
    expect(await page.locator('tbody tr a').getAttribute('href')).toBe(
      `/metrics/${ids[1]}`,
    )
    expect(await page.getByTestId('metrics-kpi-ttfp').innerText()).toContain(
      '۸ ث',
    )
    expect(
      await page
        .getByTestId('metrics-chart-ttfp')
        .locator('[data-point]')
        .count(),
    ).toBe(1)
  } finally {
    await page.close()
  }
}, 30000)
