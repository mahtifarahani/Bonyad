import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from './helpers'

test.describe('Order record history tab', () => {
  test('answers who changed the price in two clicks, filters by person, and unfolds system events', async ({
    page,
  }) => {
    await page.goto('/orders/1')

    // Click the History tab.
    await page.getByRole('tab', { name: 'تاریخچه' }).click()
    await expect(page).toHaveURL(/\/orders\/1\/history$/)

    // Immediately shows who changed the price with formatted old → new values.
    await expect(page.getByText('مهدی فراهانی')).toBeVisible()
    await expect(page.getByText('مبلغ کل')).toBeVisible()

    // System events are folded by default.
    await expect(page.getByText('درگاه پرداخت')).not.toBeVisible()

    // Unfold system events via the switch.
    await page.getByRole('switch').click()
    await expect(page.getByText('درگاه پرداخت')).toBeVisible()

    // Filter by person (Select).
    await page.getByRole('combobox', { name: 'فیلتر بر اساس شخص' }).click()
    await page.getByRole('option', { name: 'نیما کاظمی' }).click()
    await expect(page.locator('ol').getByText('نیما کاظمی')).toBeVisible()
    await expect(page.locator('ol').getByText('مهدی فراهانی')).not.toBeVisible()

    await expectNoAxeViolations(page)
  })
})
