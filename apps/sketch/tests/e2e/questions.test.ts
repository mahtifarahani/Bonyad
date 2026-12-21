import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
beforeAll(async () => {
  server = await startSketch({
    port: 6046,
    previewPort: 6048,
    fakeModelPort: 6049,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('question card: multi choice, other text and skip submit', async () => {
  await page.goto(server.origin)
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page
    .getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
    .fill('INP_ASK3')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  const multi = page.getByRole('group', { name: 'کدام بخش‌ها؟' })
  await multi.waitFor({ timeout: 20000 })
  const card = page.getByTestId('question-card')
  expect(await multi.evaluate((el) => getComputedStyle(el).direction)).toBe(
    'rtl',
  )
  expect(await card.getByText('پرسش ۱ از ۲', { exact: true }).count()).toBe(1)
  expect(
    await page
      .locator('[data-slot=message-scroller] [data-testid=question-card]')
      .count(),
  ).toBe(0)
  const next = card.getByRole('button', { name: 'ادامه', exact: true })
  expect(await next.isDisabled()).toBe(true)
  await multi.getByText('لیست', { exact: true }).click()
  await multi.getByText('جزئیات', { exact: true }).click()
  await multi.getByText('جزئیات', { exact: true }).click()
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(false)
  await multi.getByText('جزئیات', { exact: true }).click()
  await multi.getByRole('textbox', { name: 'سایر', exact: true }).fill('گزارش')
  expect(
    await multi
      .getByRole('checkbox', { name: 'لیست', exact: true })
      .isChecked(),
  ).toBe(true)
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(true)
  await next.click()
  const second = page.getByRole('group', { name: 'از کجا شروع کنیم؟' })
  await second.waitFor()
  expect(await multi.count()).toBe(0)
  const submit = card.getByRole('button', { name: 'ارسال پاسخ', exact: true })
  const other = second.getByRole('textbox', { name: 'سایر', exact: true })
  expect(await submit.isDisabled()).toBe(true)
  await other.fill('   ')
  expect(await submit.isDisabled()).toBe(true)
  await other.fill('پیشنهاد')
  expect(await submit.isEnabled()).toBe(true)
  await second.getByText('کوپن‌ها', { exact: true }).click()
  expect(await other.inputValue()).toBe('')
  await other.fill('پیشنهاد دیگر')
  expect(
    await second
      .getByRole('radio', { name: 'کوپن‌ها', exact: true })
      .isChecked(),
  ).toBe(false)
  await second.getByText('کوپن‌ها', { exact: true }).click()
  expect(
    await second
      .getByRole('radio', { name: 'کوپن‌ها', exact: true })
      .isChecked(),
  ).toBe(true)
  await card.getByRole('button', { name: 'قبلی', exact: true }).click()
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(true)
  expect(
    await multi
      .getByRole('textbox', { name: 'سایر', exact: true })
      .inputValue(),
  ).toBe('گزارش')
  await next.click()
  const answerSent = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().endsWith('/answer'),
  )
  await card.getByRole('button', { name: 'رد کردن', exact: true }).click()
  expect((await answerSent).ok()).toBe(true)
  const expected = {
    answers: { 'کدام بخش‌ها؟': ['لیست', 'جزئیات', 'گزارش'] },
    skipped: ['از کجا شروع کنیم؟'],
    note: 'For each skipped question, proceed with the default you stated.',
  }
  await expect
    .poll(
      async () =>
        page
          .getByText('پاسخ: ' + JSON.stringify(expected), { exact: true })
          .count(),
      { timeout: 20000 },
    )
    .toBe(1)
  expect(
    await page.getByRole('group', { name: 'از کجا شروع کنیم؟' }).count(),
  ).toBe(0)
  const summary = page.getByTestId('question-card')
  expect(
    await summary.getByText('لیست، جزئیات، گزارش', { exact: true }).count(),
  ).toBe(1)
  expect(await summary.getByText('رد شد', { exact: true }).count()).toBe(1)
})
