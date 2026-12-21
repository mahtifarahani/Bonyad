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
  page.setDefaultTimeout(30000)
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

async function openQuestions() {
  await page.goto(server.origin)
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page
    .getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
    .fill('INP_ASK3')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await page
    .getByRole('group', { name: 'کدام بخش‌ها؟' })
    .waitFor({ timeout: 20000 })
}

test('keys pick, move and confirm; the answer collapses to a summary', async () => {
  await openQuestions()
  const multi = page.getByRole('group', { name: 'کدام بخش‌ها؟' })
  await expect
    .poll(() => multi.evaluate((el) => el === document.activeElement))
    .toBe(true)
  await page.keyboard.press('Enter') // ادامه disabled: nothing happens
  expect(await multi.count()).toBe(1)
  await page.keyboard.press('1')
  expect(
    await multi
      .getByRole('checkbox', { name: 'لیست', exact: true })
      .isChecked(),
  ).toBe(true)
  await page
    .locator(':focus')
    .dispatchEvent('keydown', { key: '۲', code: 'Digit2', bubbles: true })
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(true)
  await page
    .locator(':focus')
    .dispatchEvent('keydown', { key: '۲', code: 'Digit2', bubbles: true })
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(false)
  await page.keyboard.press('Control+2')
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(false)
  await page.keyboard.press('3') // options + 1 focuses «سایر»
  const other = multi.getByRole('textbox', { name: 'سایر', exact: true })
  expect(await other.evaluate((el) => el === document.activeElement)).toBe(true)
  await page.keyboard.press('2')
  expect(await other.inputValue()).toBe('2')
  expect(
    await multi
      .getByRole('checkbox', { name: 'جزئیات', exact: true })
      .isChecked(),
  ).toBe(false)
  await other.fill('')
  await page.keyboard.press('Escape') // leaves the input, does not skip
  expect(await multi.evaluate((el) => el === document.activeElement)).toBe(true)
  await page.keyboard.press('ArrowDown')
  expect(
    await multi
      .getByRole('checkbox', { name: 'لیست', exact: true })
      .evaluate((el) => el === document.activeElement),
  ).toBe(true)
  await page.keyboard.press('Enter')
  const second = page.getByRole('group', { name: 'از کجا شروع کنیم؟' })
  await expect
    .poll(() => second.evaluate((el) => el === document.activeElement))
    .toBe(true)
  await page
    .locator(':focus')
    .dispatchEvent('keydown', { key: '۲', code: 'Digit2', bubbles: true })
  expect(
    await second
      .getByRole('radio', { name: 'کوپن‌ها', exact: true })
      .isChecked(),
  ).toBe(true)
  const sent = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url().endsWith('/answer'),
  )
  await page.keyboard.press('Enter')
  expect((await sent).ok()).toBe(true)
  await expect
    .poll(() =>
      page.getByRole('button', { name: 'ارسال پاسخ', exact: true }).count(),
    )
    .toBe(0)
  expect(await page.getByRole('group', { name: 'کدام بخش‌ها؟' }).count()).toBe(0)
  const card = page.getByTestId('question-card')
  expect(await card.getByText('پاسخ ثبت شد', { exact: true }).count()).toBe(1)
  expect(await card.getByText('کوپن‌ها', { exact: true }).count()).toBe(1)
})

test('an open question blocks composer send and explains why', async () => {
  await openQuestions()
  expect(
    await page
      .getByText('ابتدا به پرسش بالا پاسخ دهید.', { exact: true })
      .count(),
  ).toBe(1)
  expect(await page.getByTestId('composer-send').count()).toBe(0)
})

test('skip-all submits defaults and cancelled cards cannot be answered', async () => {
  await openQuestions()
  const sent = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url().endsWith('/answer'),
  )
  await page.getByRole('button', { name: 'رد کردن همه', exact: true }).click()
  expect((await sent).ok()).toBe(true)
  await expect
    .poll(() =>
      page
        .getByTestId('question-card')
        .getByText('رد شد', { exact: true })
        .count(),
    )
    .toBe(2)
  await openQuestions()
  await page.getByRole('button', { name: 'توقف', exact: true }).click()
  await page
    .getByTestId('question-card')
    .getByText('لغو شد', { exact: true })
    .waitFor({ timeout: 20000 })
  expect(
    await page.getByRole('button', { name: 'ارسال پاسخ', exact: true }).count(),
  ).toBe(0)
  expect(await page.getByRole('group', { name: 'کدام بخش‌ها؟' }).count()).toBe(0)
})

test('Esc skips the current question and Back returns to it', async () => {
  await openQuestions()
  const multi = page.getByRole('group', { name: 'کدام بخش‌ها؟' })
  await expect
    .poll(() => multi.evaluate((el) => el === document.activeElement))
    .toBe(true)
  await page.keyboard.press('Escape')
  await page.getByRole('group', { name: 'از کجا شروع کنیم؟' }).waitFor()
  await page
    .getByTestId('question-card')
    .getByRole('button', { name: 'قبلی', exact: true })
    .click()
  const status = page
    .getByTestId('question-card')
    .locator('p')
    .filter({ hasText: 'پرسش ۱ از ۲' })
  expect(await status.count()).toBe(1)
  expect(await status.innerText()).toContain('رد شد')
  await page.getByRole('button', { name: 'توقف', exact: true }).click()
})
