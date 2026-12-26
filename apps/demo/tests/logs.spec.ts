import { expect, test } from '@playwright/test'

import { bodyRows, expectNoAxeViolations, search } from './helpers'

test('logs list (cursor): paging, filters, and detail sheet in URL', async ({
  page,
}) => {
  await page.goto('/logs')
  await expect(bodyRows(page)).toHaveCount(20)
  await expect(bodyRows(page).first()).toContainText('۲۵۰')
  await expect(page.getByRole('button', { name: 'قبلی' })).toBeDisabled()
  await expectNoAxeViolations(page)

  // Cursor next / previous
  await page.getByRole('button', { name: 'بعدی' }).click()
  await expect(bodyRows(page).first()).toContainText('۲۳۰')
  expect(search(page).cursor).toBe('"231"')
  await page.getByRole('button', { name: 'قبلی' }).click()
  await expect.poll(() => search(page)).toEqual({})

  // Open event detail Sheet and check URL + LTR JSON block
  await bodyRows(page).first().getByRole('link').first().click()
  await expect.poll(() => search(page).event).toBe('250')
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await expect(sheet.getByRole('heading', { name: 'رویداد ۲۵۰' })).toBeVisible()
  await expect(sheet.locator('pre[dir="ltr"]')).toContainText('"eventId": 250')
  await sheet.evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    ),
  )
  await expectNoAxeViolations(page)
  await sheet.getByRole('button', { name: 'بستن' }).click()
  await expect.poll(() => search(page).event).toBeUndefined()

  // Level filter
  await page.getByRole('combobox', { name: 'سطح' }).click()
  await page.getByRole('option', { name: 'خطا' }).click()
  await expect.poll(() => search(page).level).toBe('error')
  await expect(bodyRows(page).filter({ hasText: 'هشدار' })).toHaveCount(0)

  // Source filter
  await page.getByRole('button', { name: 'منبع' }).click()
  await page.getByRole('option', { name: 'پرداخت‌ها' }).click()
  await page.keyboard.press('Escape')
  await expect.poll(() => search(page).source).toContain('payments')

  // Search filter
  await page.getByRole('searchbox', { name: 'جستجو' }).fill('درگاه')
  await expect.poll(() => search(page).q).toBe('درگاه')
  await expect(bodyRows(page).first()).toContainText('درگاه')
})

test('the detail of a failed request shows its steps and names the one that failed', async ({
  page,
}) => {
  await page.goto('/logs?event=250')
  const sheet = page.getByRole('dialog', { name: 'رویداد ۲۵۰' })
  const trace = sheet.getByRole('treegrid', { name: 'زمان هر مرحله' })
  await expect(trace.getByRole('rowheader')).toHaveText([
    'POST /notifications/sms',
    'template.render',
    'sms.send',
  ])
  await expect(
    trace.getByRole('row', { name: /^sms\.send شروع در ۱۰۲/ }),
  ).toBeVisible()
  await expect(sheet.getByText(/sms\.send.*ناموفق شد/)).toBeVisible()
  await expectNoAxeViolations(page)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('logs list renders cards and filters via mobile drawer', async ({
    page,
  }) => {
    await page.goto('/logs')
    await expect(page.locator('[data-slot="data-table"]')).toHaveAttribute(
      'data-layout',
      'cards',
    )
    const cards = page.locator('[data-slot="data-table-card"]')
    await expect(cards).toHaveCount(20)
    await expectNoAxeViolations(page)

    await page.getByRole('button', { name: 'فیلترها' }).click()
    const drawer = page.getByRole('dialog', { name: 'فیلترها' })
    await drawer.getByRole('button', { name: 'خطا' }).click()
    await expect.poll(() => search(page)).toEqual({ level: 'error' })
    await drawer.getByRole('button', { name: 'نمایش نتایج' }).click()
    await expect(cards.filter({ hasText: 'هشدار' })).toHaveCount(0)
  })
})
