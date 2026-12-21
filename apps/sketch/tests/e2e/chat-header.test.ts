import type { ChatEvent } from '../../shared/protocol'
import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { chatId, launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(30000)
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

async function openChat() {
  const response = await page.request.post(server.origin + '/api/sessions', {
    data: {},
  })
  const { id } = await response.json()
  await page.goto(server.origin + '/c/' + id)
  await page.getByTestId('chat-title').waitFor({ timeout: 30000 })
  await expect
    .poll(() => page.getByTestId('run-state').getAttribute('data-state'))
    .toBe('idle')
  return id as string
}
async function send(text: string) {
  await page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…').fill(text)
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
}
async function finished() {
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 30000 })
}

test('rename in the header persists after reload and a later turn keeps it', async () => {
  await openChat()
  await send('A small report')
  await finished()
  await page
    .locator('header')
    .getByRole('button', { name: 'گزینه‌های گفتگو', exact: true })
    .click()
  await page.getByRole('menuitem', { name: 'تغییر نام', exact: true }).click()
  const input = page.getByTestId('inline-edit-input')
  await input.fill('گزارش سفارش‌ها')
  const renamed = page.waitForResponse(
    (response) =>
      response.url().endsWith('/title') &&
      response.request().method() === 'PUT',
  )
  await input.press('Enter')
  expect((await renamed).ok()).toBe(true)
  await page.reload()
  await expect
    .poll(() => page.getByTestId('chat-title').innerText())
    .toBe('گزارش سفارش‌ها')
  await send('Another small report')
  await finished()
  expect(await page.getByTestId('chat-title').innerText()).toBe('گزارش سفارش‌ها')
  const sessions = await (
    await page.request.get(server.origin + '/api/sessions')
  ).json()
  expect(
    sessions.find((s: { id: string }) => s.id === chatId(page)).title,
  ).toBe('گزارش سفارش‌ها')
})

test('blank rename cancels and a failed rename restores the title', async () => {
  await openChat()
  const original = await page.getByTestId('chat-title').innerText()
  let requests = 0
  await page.route('**/api/sessions/*/title', async (route) => {
    requests++
    await route.fulfill({ status: 500, json: { error: 'rename unavailable' } })
  })
  try {
    await page.getByRole('heading', { level: 1 }).getByRole('button').click()
    await page.getByTestId('inline-edit-input').fill('   ')
    await page.getByTestId('inline-edit-input').press('Enter')
    expect(requests).toBe(0)
    expect(await page.getByTestId('chat-title').innerText()).toBe(original)
    await page.getByRole('heading', { level: 1 }).getByRole('button').focus()
    await page.keyboard.press('Enter')
    await page.getByTestId('inline-edit-input').fill('نام تازه')
    await page.getByTestId('inline-edit-input').press('Enter')
    await page
      .getByText('تغییر نام انجام نشد. دوباره تلاش کنید.', { exact: true })
      .waitFor({ timeout: 30000 })
    expect(requests).toBe(1)
    expect(await page.getByTestId('chat-title').innerText()).toBe(original)
  } finally {
    await page.unroute('**/api/sessions/*/title')
  }
})

test('approve has one primary button, reports failures and succeeds on retry', async () => {
  await openChat()
  await send('A small report')
  await finished()
  const approve = page.getByRole('button', { name: 'تأیید', exact: true })
  expect(await approve.count()).toBe(1)
  expect(await approve.getAttribute('class')).toContain('bg-primary')
  await page.route('**/approve', (route) =>
    route.fulfill({ status: 500, json: { error: 'approval unavailable' } }),
  )
  await approve.click()
  await page
    .getByText('تأیید انجام نشد. دوباره تلاش کنید.', { exact: true })
    .waitFor({ timeout: 30000 })
  await page.unroute('**/approve')
  await approve.click()
  await page
    .getByText('صفحه تأیید شد.', { exact: true })
    .waitFor({ timeout: 30000 })
  expect(
    await page.locator('header').getByText('تأییدشده', { exact: true }).count(),
  ).toBe(1)
  expect(await approve.isEnabled()).toBe(true)
})

test('the panel toggle is pressed while open and versions reopens it', async () => {
  await openChat()
  const hide = page.getByRole('button', {
    name: 'پنهان کردن پیش‌نمایش',
    exact: true,
  })
  expect(await hide.getAttribute('aria-pressed')).toBe('true')
  await hide.click()
  expect(
    await page
      .getByRole('button', { name: 'نمایش پیش‌نمایش', exact: true })
      .getAttribute('aria-pressed'),
  ).toBe('false')
  await page
    .locator('header')
    .getByRole('button', { name: 'گزینه‌های گفتگو', exact: true })
    .click()
  await page.getByRole('menuitem', { name: 'نسخه‌ها', exact: true }).click()
  expect(await hide.getAttribute('aria-pressed')).toBe('true')
  await page
    .locator('header')
    .getByRole('button', { name: 'گزینه‌های گفتگو', exact: true })
    .click()
  await page
    .getByRole('menuitem', { name: 'معیارهای این گفتگو', exact: true })
    .click()
  await expect.poll(() => new URL(page.url()).pathname).toMatch(/^\/metrics\//)
})

test('the title does not move by a pixel while the running timer ticks', async () => {
  await openChat()
  await send('SLOW')
  const state = page.getByTestId('run-state')
  await expect.poll(() => state.getAttribute('data-state')).toBe('running')
  const timer = state.getByTestId('elapsed-time')
  await timer.waitFor({ timeout: 30000 })
  const before = await page.getByTestId('chat-title').boundingBox()
  const digits = await timer.innerText()
  await page.waitForTimeout(2000)
  expect(await page.getByTestId('chat-title').boundingBox()).toEqual(before)
  expect(await timer.innerText()).not.toBe(digits)
  expect(await state.innerText()).toContain('در حال کار')
  expect(
    await page.getByRole('button', { name: 'تأیید', exact: true }).isDisabled(),
  ).toBe(true)
  await page.getByRole('button', { name: 'توقف', exact: true }).click()
  await finished()
})

test('run-announcer reads start then finish and stays silent on history replay', async () => {
  const tab = await browser.newPage()
  tab.setDefaultTimeout(30000)
  // Control SSE timing independently of check_preview's browser/build duration.
  await tab.addInitScript(() => {
    class TestSource extends EventTarget {
      onopen: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor() {
        super()
        Object.assign(window, { chatSource: this })
        setTimeout(() => {
          this.onopen?.()
          for (const event of JSON.parse(
            sessionStorage.getItem('header-test-events') ?? '[]',
          ))
            this.dispatchEvent(
              new MessageEvent('chat', { data: JSON.stringify(event) }),
            )
        }, 0)
      }
      close() {}
    }
    Object.assign(window, { EventSource: TestSource })
  })
  const emit = (event: ChatEvent) =>
    tab.evaluate((event) => {
      const events = JSON.parse(
        sessionStorage.getItem('header-test-events') ?? '[]',
      )
      sessionStorage.setItem(
        'header-test-events',
        JSON.stringify([...events, event]),
      )
      ;(
        window as unknown as { chatSource: EventTarget }
      ).chatSource.dispatchEvent(
        new MessageEvent('chat', { data: JSON.stringify(event) }),
      )
    }, event)
  try {
    const { id } = await (
      await tab.request.post(server.origin + '/api/sessions', { data: {} })
    ).json()
    await tab.goto(server.origin + '/c/' + id)
    await expect
      .poll(() => tab.getByTestId('run-state').getAttribute('data-state'))
      .toBe('idle')
    await tab.waitForTimeout(600)
    const announcer = tab.getByTestId('run-announcer')
    expect(await announcer.innerText()).toBe('')
    await emit({
      type: 'turn_start',
      turn: 1,
      seq: 1,
      at: Date.now(),
      model: 'fake-1',
    })
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار شروع شد.')
    await emit({
      type: 'turn_end',
      turn: 1,
      seq: 2,
      at: Date.now(),
      stopReason: 'end_turn',
      previewOk: null,
    })
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار تمام شد.')
    await tab.reload()
    await expect
      .poll(() => tab.getByTestId('run-state').getAttribute('data-state'))
      .toBe('idle')
    await tab.waitForTimeout(600)
    expect(await tab.getByTestId('run-announcer').innerText()).toBe('')
    await emit({
      type: 'turn_start',
      turn: 2,
      seq: 3,
      at: Date.now(),
      model: 'fake-1',
    })
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار شروع شد.')
    await emit({
      type: 'turn_end',
      turn: 2,
      seq: 4,
      at: Date.now(),
      stopReason: 'error',
      previewOk: null,
    })
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار با خطا تمام شد.')
    expect(await tab.getByTestId('run-state').innerText()).toBe(
      'خطا در آخرین نوبت',
    )
    await tab.evaluate(() =>
      (
        window as unknown as { chatSource: { onerror(): void } }
      ).chatSource.onerror(),
    )
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('اتصال قطع شد. در حال اتصال دوباره.')
    expect(await tab.getByTestId('run-state').innerText()).toBe(
      'در حال اتصال دوباره…',
    )
    await tab.evaluate(() =>
      (
        window as unknown as { chatSource: { onopen(): void } }
      ).chatSource.onopen(),
    )
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار با خطا تمام شد.')
    await emit({
      type: 'turn_start',
      turn: 3,
      seq: 5,
      at: Date.now(),
      model: 'fake-1',
    })
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار شروع شد.')
    await emit({
      type: 'turn_end',
      turn: 3,
      seq: 6,
      at: Date.now(),
      stopReason: 'cancelled',
      previewOk: null,
    })
    await expect
      .poll(() => announcer.innerText(), { timeout: 30000 })
      .toBe('کار متوقف شد.')
  } finally {
    await tab.close()
  }
})

test('the header shows waiting for your response while a question card is open', async () => {
  await page.goto(server.origin)
  await page.getByRole('button', { name: 'گفتگوی تازه', exact: true }).click()
  await send('INP_ASK3')
  await page
    .getByRole('group', { name: 'کدام بخش‌ها؟', exact: true })
    .waitFor({ timeout: 30000 })
  const state = page.getByTestId('run-state')
  expect(await state.getAttribute('data-state')).toBe('waiting')
  await expect.poll(() => state.innerText()).toBe('در انتظار پاسخ شما')
  expect(
    await page.getByRole('button', { name: 'تأیید', exact: true }).isDisabled(),
  ).toBe(true)
  await page.getByRole('button', { name: 'توقف', exact: true }).click()
  await finished()
})
