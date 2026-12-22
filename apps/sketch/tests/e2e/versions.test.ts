import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { launchBrowser, settle, startSketch } from './server.ts'
import { previewOption, showPrevious } from './preview-options.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const post = (path: string, body: unknown) =>
  fetch(`${server.origin}/api/sessions/${id}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
async function turn(text = 'BUILD') {
  const before = await fetch(
    `${server.origin}/api/sessions/${id}/versions`,
  ).then((r) => r.json())
  expect((await post('messages', { text })).status).toBe(202)
  await expect
    .poll(
      async () => {
        const versions = await fetch(
          `${server.origin}/api/sessions/${id}/versions`,
        ).then((r) => r.json())
        return versions.length
      },
      { timeout: 120000 },
    )
    .toBe(before.length + 1)
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 120000 })
}
const versions = async () => {
  await page.getByRole('tab', { name: 'نسخه‌ها' }).click()
  await page.getByTestId('versions-list').waitFor()
}
const row = (n: number) =>
  page.locator(`[data-testid="version-row"][data-turn="${n}"]`)

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  id = (
    await fetch(`${server.origin}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }).then((r) => r.json())
  ).id
  await page.goto(`${server.origin}/c/${id}`)
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('versions are newest first and an old version is read-only until returning live', async () => {
  await turn()
  await turn()
  await versions()
  expect(
    await page
      .getByTestId('version-row')
      .evaluateAll((rows) => rows.map((r) => r.getAttribute('data-turn'))),
  ).toEqual(['2', '1'])
  expect(await row(2).getByText('فعلی', { exact: true }).count()).toBe(1)
  await row(1)
    .getByRole('button', { name: /^نسخهٔ ۱(?: |$)/ })
    .click()
  await page.getByText('در حال دیدن نسخهٔ ۱', { exact: true }).waitFor()
  expect(
    await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .isDisabled(),
  ).toBe(true)
  expect(
    await (
      await previewOption(page, 'menuitemcheckbox', 'دیدن نسخهٔ قبل')
    ).getAttribute('aria-disabled'),
  ).toBe('true')
  await page.keyboard.press('Escape')
  await page.getByRole('menu').waitFor({ state: 'hidden' })
  await page
    .getByRole('button', { name: 'بازگشت به نسخهٔ فعلی', exact: true })
    .click()
  await page.getByTestId('version-banner').waitFor({ state: 'hidden' })
})

test('rapid version clicks show the last version', async () => {
  await turn()
  await versions()
  let delivered!: () => void
  const delayedResponse = new Promise<void>((resolve) => {
    delivered = resolve
  })
  await page.route(`**/api/sessions/${id}/before`, async (route) => {
    const response = await route.fetch()
    if (route.request().postDataJSON()?.turn === 1)
      await new Promise((resolve) => setTimeout(resolve, 500))
    await route.fulfill({ response })
    if (route.request().postDataJSON()?.turn === 1) delivered()
  })
  await page.getByTestId('versions-list').evaluate((list) => {
    for (const turn of [1, 2])
      list
        .querySelector<HTMLButtonElement>(
          `[data-turn="${turn}"] button:not([aria-haspopup])`,
        )!
        .click()
  })
  await page.getByText('در حال دیدن نسخهٔ ۲', { exact: true }).waitFor()
  await delayedResponse
  await settle(page)
  const banner = (await page.getByTestId('version-banner').textContent()) ?? ''
  expect(banner).toContain('در حال دیدن نسخهٔ ۲')
  expect(banner).toContain('فقط خواندنی')
  const src = new URL(
    (await page.getByTestId('preview-frame').getAttribute('src'))!,
  )
  expect(src.pathname).toContain(`${id}.before/`)
  expect(src.searchParams.get('version')).toBe('2')
  await page.unroute(`**/api/sessions/${id}/before`)
})

test('restore cancellation keeps the head and confirmation restores without deleting later versions', async () => {
  await page
    .getByTestId('version-banner')
    .getByRole('button', { name: 'بازگردانی این نسخه', exact: true })
    .click()
  await page.getByRole('button', { name: 'انصراف', exact: true }).click()
  expect(
    (
      await fetch(`${server.origin}/api/sessions/${id}/versions`).then((r) =>
        r.json(),
      )
    ).find((v: { current: boolean }) => v.current).turn,
  ).toBe(3)
  await page
    .getByRole('button', { name: 'بازگشت به نسخهٔ فعلی', exact: true })
    .click()
  await versions()
  await row(1)
    .getByRole('button', { name: 'گزینه‌های نسخهٔ ۱', exact: true })
    .click()
  await page
    .getByRole('menuitem', { name: 'بازگردانی این نسخه', exact: true })
    .click()
  await page.getByRole('button', { name: 'بازگردانی', exact: true }).click()
  await page.getByText('به نسخهٔ نوبت ۱ برگشت.', { exact: true }).waitFor()
  await versions()
  expect(await row(1).getByText('فعلی', { exact: true }).count()).toBe(1)
  expect(await page.getByTestId('version-row').count()).toBe(3)
})

test('starting a turn while viewing returns to live', async () => {
  await row(2)
    .getByRole('button', { name: /^نسخهٔ ۲(?: |$)/ })
    .click()
  await page.getByTestId('version-banner').waitFor()
  await turn()
  await page.getByTestId('version-banner').waitFor({ state: 'hidden' })
  expect(
    await page.getByTestId('preview-frame').getAttribute('src'),
  ).not.toContain('.before')
})

test('compare remembers the chosen turn, current row returns live, and Escape exits view', async () => {
  await versions()
  await row(1)
    .getByRole('button', { name: 'گزینه‌های نسخهٔ ۱', exact: true })
    .click()
  await page
    .getByRole('menuitem', { name: 'مقایسه با نسخهٔ فعلی', exact: true })
    .click()
  await page
    .getByTestId('version-banner')
    .getByText('نوبت ۱', { exact: true })
    .waitFor()
  expect(
    new URL(
      (await page.getByTestId('preview-frame').getAttribute('src'))!,
    ).searchParams.get('version'),
  ).toBe('1')
  await showPrevious(page)
  await page.getByTestId('version-banner').waitFor({ state: 'hidden' })
  await showPrevious(page)
  await page
    .getByTestId('version-banner')
    .getByText('نوبت ۱', { exact: true })
    .waitFor()
  await versions()
  await row(4)
    .getByRole('button', { name: 'گزینه‌های نسخهٔ ۴', exact: true })
    .click()
  await page
    .getByRole('menuitem', { name: 'دیدن نسخهٔ فعلی', exact: true })
    .waitFor()
  expect(await page.getByRole('menuitem').allTextContents()).toEqual([
    'دیدن نسخهٔ فعلی',
  ])
  await page
    .getByRole('menuitem', { name: 'دیدن نسخهٔ فعلی', exact: true })
    .click()
  await page.getByTestId('version-banner').waitFor({ state: 'hidden' })
  await versions()
  await row(1)
    .getByRole('button', { name: /^نسخهٔ ۱(?: |$)/ })
    .click()
  await page.getByTestId('version-banner').waitFor()
  await page.keyboard.press('Escape')
  await page.getByTestId('version-banner').waitFor({ state: 'hidden' })
})

test('keyboard restore focuses cancel, and failure keeps the dialog available for retry', async () => {
  await versions()
  const menu = row(1).getByRole('button', {
    name: 'گزینه‌های نسخهٔ ۱',
    exact: true,
  })
  await menu.focus()
  await page.keyboard.press('Enter')
  await page
    .getByRole('menuitem', { name: 'بازگردانی این نسخه', exact: true })
    .focus()
  await page.keyboard.press('Enter')
  await page.getByRole('alertdialog', { name: 'بازگردانی نسخهٔ ۱؟' }).waitFor()
  expect(
    await page
      .getByRole('button', { name: 'انصراف', exact: true })
      .evaluate((el) => el === document.activeElement),
  ).toBe(true)
  expect(
    await page
      .getByRole('alertdialog')
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe('none')
  await page.route(`**/api/sessions/${id}/restore`, (route) =>
    route.fulfill({ status: 500, body: 'failed' }),
  )
  await page.getByRole('button', { name: 'بازگردانی', exact: true }).click()
  await page
    .getByText('بازگردانی انجام نشد. دوباره تلاش کنید.', { exact: true })
    .waitFor()
  expect(await page.getByRole('alertdialog').count()).toBe(1)
  expect(
    await page
      .getByRole('button', { name: 'بازگردانی', exact: true })
      .isEnabled(),
  ).toBe(true)
  await page.getByRole('button', { name: 'انصراف', exact: true }).click()
  await page.unroute(`**/api/sessions/${id}/restore`)
})

test('versions show loading, error with retry, and the empty state', async () => {
  await page.getByRole('tab', { name: 'پیش‌نمایش', exact: true }).click()
  let fail = true
  await page.route(`**/api/sessions/${id}/versions`, (route) =>
    route.fulfill({
      status: fail ? 500 : 200,
      contentType: 'application/json',
      body: fail ? 'failed' : '[]',
    }),
  )
  await page.getByRole('tab', { name: 'نسخه‌ها' }).click()
  await page.getByText('دریافت نسخه‌ها انجام نشد.', { exact: true }).waitFor()
  fail = false
  await page.getByRole('button', { name: 'تلاش دوباره', exact: true }).click()
  await page.getByText('هنوز نسخه‌ای ساخته نشده است.', { exact: true }).waitFor()
  await page
    .getByText('پس از پایان اولین کار، نسخه‌ها اینجا می‌آیند.', { exact: true })
    .waitFor()
  await page.unroute(`**/api/sessions/${id}/versions`)
  const emptyId = (
    await fetch(`${server.origin}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }).then((r) => r.json())
  ).id
  let release!: () => void
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(`**/api/sessions/${emptyId}/versions`, async (route) => {
    await hold
    await route.fulfill({ contentType: 'application/json', body: '[]' })
  })
  await page.goto(`${server.origin}/c/${emptyId}`)
  await page.getByRole('tab', { name: 'نسخه‌ها' }).click()
  await page.getByLabel('در حال دریافت نسخه‌ها', { exact: true }).waitFor()
  expect(await page.locator('[data-slot=skeleton]').count()).toBe(3)
  release()
  await page.getByText('هنوز نسخه‌ای ساخته نشده است.', { exact: true }).waitFor()
})
