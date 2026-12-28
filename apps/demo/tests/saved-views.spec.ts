import { expect, test } from '@playwright/test'

import { bodyRows, expectNoAxeViolations } from './helpers'

test.describe('Saved views on Orders', () => {
  test('applies a saved view with relative dates and columns, detects changes, and saves a new view', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(bodyRows(page).first()).toBeVisible()

    // Apply "High-value orders" saved view (sorts by -total and hides createdAt column).
    await page.getByRole('button', { name: 'سفارش‌های کلان' }).click()
    await expect(page).toHaveURL(/savedView=high-value/)
    await expect(page).toHaveURL(/sort=-total/)
    await expect(page).toHaveURL(/cols=createdAt/)

    // Apply "Pending this week" saved view (uses relative datePreset=7d).
    await page.getByRole('button', { name: 'در انتظار این هفته' }).click()
    await expect(page).toHaveURL(/savedView=pending-week/)
    await expect(page).toHaveURL(/datePreset=7d/)
    await expect(page).toHaveURL(/status=.*pending/)

    // Modifying a filter shows the "Modified" badge and save actions.
    await page.getByPlaceholder('کد یا نام مشتری').fill('علی')
    await expect(page.getByText('تغییر کرده')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'ذخیرهٔ تغییرات' }),
    ).toBeVisible()

    // Save as a new view via FormDialog.
    await page.getByRole('button', { name: 'ذخیره به عنوان نمای جدید' }).click()
    await page.getByLabel('نام نما').fill('سفارش‌های علی')
    await page.getByRole('button', { name: 'ذخیره', exact: true }).click()

    await expect(
      page.getByRole('button', { name: 'سفارش‌های علی', exact: true }),
    ).toBeVisible()
    await expectNoAxeViolations(page)
  })
})
