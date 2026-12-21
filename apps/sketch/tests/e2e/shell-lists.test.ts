import type { SessionSummary } from '../../shared/protocol'
import type { Browser, Page } from 'playwright'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { chatDir } from '../../server/paths'
import { chatId, launchBrowser, settle, startSketch } from './server'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
const ids: string[] = []
const rows = () => page.getByTestId('start-row')
async function post(path: string, body: unknown = {}) {
  const response = await fetch(server.origin + '/api/sessions' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  expect(response.ok).toBe(true)
  return response
}
async function sessions(): Promise<SessionSummary[]> {
  return fetch(server.origin + '/api/sessions').then((r) => r.json())
}

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  for (let n = 0; n < 21; n++) {
    const { id } = await (await post('')).json()
    ids.push(id)
    await post(`/${id}/messages`, { text: `گفتگوی آزمایشی ${n}` })
    await vi.waitFor(
      async () => {
        const events = await readFile(
          join(chatDir(id), 'events.ndjson'),
          'utf8',
        )
        // Setup, not an assertion: vi.waitFor retries until this stops throwing.
        const ended = events
          .split('\n')
          .filter(Boolean)
          .some((line) => JSON.parse(line).type === 'turn_end')
        if (!ended) throw new Error(`chat ${id} has not ended its turn`)
        const session = (await sessions()).find((s) => s.id === id)
        if (!(session && session.turns > 0 && !session.running))
          throw new Error(`chat ${id} is not listed as finished`)
      },
      { timeout: 120000 },
    )
  }
  await post(`/${ids[0]}/approve`)
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('approved tab lists only approved chats and persists across reloads', async () => {
  await page.goto(server.origin)
  await page
    .getByTestId('start-tabs')
    .getByRole('tab', { name: 'تأییدشده‌ها', exact: true })
    .click()
  await expect.poll(() => rows().count()).toBe(1)
  expect(await rows().getAttribute('data-session-id')).toBe(ids[0])
  expect(await rows().innerText()).toContain('تأییدشده')
  await page.reload()
  await expect.poll(() => rows().count()).toBe(1)
  expect(
    await page
      .getByRole('tab', { name: 'تأییدشده‌ها', exact: true })
      .getAttribute('aria-selected'),
  ).toBe('true')
})

test('more than twenty chats reveal a second page with show more', async () => {
  await page.goto(server.origin)
  await page
    .getByTestId('start-tabs')
    .getByRole('tab', { name: 'گفتگوها', exact: true })
    .click()
  await expect.poll(() => rows().count()).toBe(20)
  await page.getByRole('button', { name: 'نمایش بیشتر', exact: true }).click()
  await expect.poll(() => rows().count()).toBe(21)
  expect(
    new Set(
      await rows().evaluateAll((elements) =>
        elements.map((e) => e.getAttribute('data-session-id')),
      ),
    ).size,
  ).toBe(21)
  expect(
    await page
      .getByRole('button', { name: 'نمایش بیشتر', exact: true })
      .count(),
  ).toBe(0)
})

test('failed session fetch shows the compact list error and retry recovers', async () => {
  await page.route('**/api/sessions', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ status: 500, body: 'x' })
      : route.continue(),
  )
  await page.goto(server.origin)
  const error = page.getByTestId('start-list').getByRole('alert')
  await error.waitFor()
  expect(await error.innerText()).toContain('گفتگوهای اخیر دریافت نشدند.')
  expect(await error.getAttribute('data-tone')).toBe('error')
  expect(await page.getByTestId('start-tabs').count()).toBe(0)
  await page.unroute('**/api/sessions')
  await error.getByRole('button', { name: 'تلاش دوباره', exact: true }).click()
  await expect.poll(() => rows().count()).toBe(20)
  await settle(page)
})

test('loading uses four row skeletons and an empty list renders nothing', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/sessions', async (route) => {
    await gate
    await route.fulfill({ json: [] })
  })
  try {
    await page.goto(server.origin)
    const busy = page.getByTestId('start-list').locator('[aria-busy="true"]')
    await busy.waitFor()
    expect(await busy.locator('[data-slot="skeleton"]').count()).toBe(8)
    expect(await busy.innerText()).toContain('در حال دریافت گفتگوها…')
  } finally {
    release()
  }
  await expect.poll(() => page.getByTestId('start-list').count()).toBe(0)
  await page.unroute('**/api/sessions')
})

test('approved-empty keeps tabs and explains where approved pages will appear', async () => {
  const list = (await sessions()).map((s) => ({ ...s, approvedAt: null }))
  await page.route('**/api/sessions', (route) => route.fulfill({ json: list }))
  await page.goto(server.origin)
  await page.getByRole('tab', { name: 'تأییدشده‌ها', exact: true }).click()
  const empty = page.getByTestId('start-empty')
  await empty.waitFor()
  expect(await empty.innerText()).toContain('هنوز صفحه‌ای تأیید نشده است')
  expect(await empty.innerText()).toContain(
    'پس از تأیید یک صفحه، اینجا نمایش داده می‌شود.',
  )
  expect(await empty.getByRole('button').count()).toBe(0)
  expect(await rows().count()).toBe(0)
  await page.unroute('**/api/sessions')
})

test('groups rows by last run, shows badges and Persian meta, and opens a chat', async () => {
  const list = (await sessions()).slice(0, 3)
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  list[0] = {
    ...list[0]!,
    lastRunAt: Date.now(),
    running: true,
    approvedAt: null,
  }
  list[1] = {
    ...list[1]!,
    lastRunAt: yesterday.getTime(),
    approvedAt: Date.now(),
  }
  list[2] = {
    ...list[2]!,
    lastRunAt: Date.now() - 14 * 86400000,
    approvedAt: null,
  }
  await page.route('**/api/sessions', (route) => route.fulfill({ json: list }))
  await page.goto(server.origin)
  await page.getByRole('tab', { name: 'گفتگوها', exact: true }).click()
  await expect.poll(() => rows().count()).toBe(3)
  const section = page.getByTestId('start-list')
  expect(await section.getByRole('heading').allTextContents()).toEqual([
    'امروز',
    'دیروز',
    'قدیمی‌تر',
  ])
  const running = section.locator(`[data-session-id="${list[0]!.id}"]`)
  expect(await running.innerText()).toContain('در حال کار')
  const meta = await running.innerText()
  expect(meta).toContain('۱ نوبت')
  expect(meta).toContain('آخرین اجرا: امروز')
  expect(
    await section.locator(`[data-session-id="${list[1]!.id}"]`).innerText(),
  ).toContain('تأییدشده')
  expect(
    await running.evaluate((element) => element.getBoundingClientRect().height),
  ).toBeGreaterThanOrEqual(64)
  expect(
    await section.evaluate((element) => element.getBoundingClientRect().width),
  ).toBe(768)
  await running.click()
  expect(chatId(page)).toBe(list[0]!.id)
  await page.unroute('**/api/sessions')
})

test('blocked storage does not prevent switching tabs', async () => {
  const isolated = await browser.newPage()
  try {
    await isolated.addInitScript(() => {
      Storage.prototype.getItem = () => {
        throw new Error('blocked')
      }
      Storage.prototype.setItem = () => {
        throw new Error('blocked')
      }
    })
    await isolated.goto(server.origin)
    await isolated.getByRole('tab', { name: 'تأییدشده‌ها', exact: true }).click()
    await expect.poll(() => isolated.getByTestId('start-row').count()).toBe(1)
  } finally {
    await isolated.close()
  }
})

test('metrics failure is an alert and retry recovers inside the frame', async () => {
  await page.route('**/api/metrics', (route) =>
    route.fulfill({ status: 500, body: 'x' }),
  )
  try {
    await page.goto(server.origin + '/metrics')
    const alert = page.getByRole('alert')
    await alert.waitFor()
    expect(await alert.innerText()).toContain('دریافت معیارها انجام نشد.')
    await page.unroute('**/api/metrics')
    await alert.getByRole('button', { name: 'تلاش دوباره', exact: true }).click()
    await page.getByTestId('metrics-table').waitFor()
    expect(await page.getByRole('main').count()).toBe(1)
  } finally {
    await page.unroute('**/api/metrics')
  }
})

test('metrics loading has no tables or section headings, then keeps empty headers', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/metrics', async (route) => {
    await gate
    await route.fulfill({ json: [] })
  })
  try {
    await page.goto(server.origin + '/metrics')
    await page.getByTestId('metrics-skeleton').waitFor()
    expect(
      await page.locator('main table, main tbody, main tr, main h2').count(),
    ).toBe(0)
    expect(
      await page
        .getByTestId('metrics-skeleton')
        .locator('[data-slot="skeleton"]')
        .count(),
    ).toBe(90)
    expect(
      await page.locator('h1').evaluate((e) => e === document.activeElement),
    ).toBe(true)
    release()
    await page.getByTestId('metrics-table').waitFor()
    expect(await page.getByTestId('metrics-table').locator('th').count()).toBe(
      9,
    )
    expect(
      await page
        .getByText('هنوز جلسه‌ای ثبت نشده است.', { exact: true })
        .count(),
    ).toBe(1)
    expect(
      await page
        .getByRole('combobox', { name: 'مدل', exact: true })
        .innerText(),
    ).toContain('همهٔ مدل‌ها')
  } finally {
    release()
    await page.unroute('**/api/metrics')
  }
})

test('metrics rows fit the expanded frame and use labelled models and exact sort names', async () => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.evaluate(() => localStorage.setItem('sketch.sidebar', 'true'))
  await page.goto(server.origin + '/metrics')
  const table = page.getByTestId('metrics-table')
  await table.waitFor()
  expect(await table.locator('tbody tr').count()).toBe(21)
  expect(
    await table
      .getByRole('button', { name: 'زمان تا اولین پیش‌نمایش سالم', exact: true })
      .count(),
  ).toBe(1)
  expect(
    await table.evaluate((e) => e.scrollWidth <= e.parentElement!.clientWidth),
  ).toBe(true)
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  const row = table
    .locator('tbody tr')
    .filter({ has: page.locator(`a[href="/metrics/${ids[0]}"]`) })
  await row.locator('td').nth(2).click()
  await page
    .getByRole('heading', { name: 'خطاهای دیده‌شده', exact: true })
    .waitFor()
  expect(
    await page
      .getByRole('button', { name: 'باز کردن گفتگو', exact: true })
      .count(),
  ).toBe(1)
  expect(await page.locator('dl > div').count()).toBe(9)
  await page.setViewportSize({ width: 1440, height: 900 })
})

test('metric detail loading has only summary labels and detail retry recovers', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const path = `**/api/metrics/${ids[0]}`
  await page.route(path, async (route) => {
    await gate
    await route.fulfill({ status: 500, body: 'x' })
  })
  try {
    await page.goto(`${server.origin}/metrics/${ids[0]}`)
    await page.getByTestId('metrics-skeleton').waitFor()
    expect(
      await page.locator('main table, main tbody, main tr, main h2').count(),
    ).toBe(0)
    expect(
      await page.getByTestId('metrics-skeleton').locator('dt').count(),
    ).toBe(9)
    release()
    const alert = page.getByRole('alert')
    await alert.waitFor()
    expect(await alert.innerText()).toContain(
      'دریافت جزئیات این جلسه انجام نشد.',
    )
    expect(
      await alert
        .getByRole('button', { name: 'بازگشت به معیارها', exact: true })
        .count(),
    ).toBe(1)
    await page.unroute(path)
    await alert.getByRole('button', { name: 'تلاش دوباره', exact: true }).click()
    await page
      .getByRole('heading', { name: 'خطاهای دیده‌شده', exact: true })
      .waitFor()
  } finally {
    release()
    await page.unroute(path)
  }
})

test('metrics filter displays model labels and filters rows', async () => {
  const list = await fetch(server.origin + '/api/metrics').then((r) => r.json())
  list[0].model = 'sample/sample-model-2'
  await page.route('**/api/metrics', (route) => route.fulfill({ json: list }))
  try {
    await page.goto(server.origin + '/metrics')
    await page.getByTestId('metrics-table').waitFor()
    const filter = page.getByRole('combobox', { name: 'مدل', exact: true })
    await filter.click()
    const option = page.getByRole('option', {
      name: 'Sample Model 2',
      exact: true,
    })
    await option.click()
    await expect.poll(() => page.locator('tbody tr').count()).toBe(1)
    expect(await filter.innerText()).toContain('Sample Model 2')
    expect(await page.getByTestId('metrics-table').innerText()).not.toContain(
      'sample/sample-model-2',
    )
    expect(await page.getByText('۱ جلسه', { exact: true }).count()).toBe(1)
  } finally {
    await page.unroute('**/api/metrics')
  }
})
