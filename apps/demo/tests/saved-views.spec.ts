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

  test('opens the default view with the list, lets "All" leave it, and asks before deleting', async ({
    page,
  }) => {
    await page.goto('/orders')
    await page.getByRole('button', { name: 'سفارش‌های کلان' }).click()
    await page.getByRole('button', { name: /گزینه‌های نمای/ }).click()
    await page.getByRole('menuitem', { name: 'تنظیم به عنوان پیش‌فرض' }).click()
    await expect(page.getByText('نمای ذخیره‌شده به‌روزرسانی شد.')).toBeVisible()

    // Inside the app: a reload would reset the mock data.
    const menu = page.getByRole('navigation').first()
    await menu.getByRole('link', { name: 'مشتریان' }).click()
    await expect(page).toHaveURL(/\/customers/)
    await menu.getByRole('link', { name: 'سفارش‌ها' }).click()
    await expect(page).toHaveURL(/savedView=high-value/)
    await page.getByRole('button', { name: 'همهٔ سفارش‌ها' }).click()
    await expect(page).not.toHaveURL(/savedView/)

    await page.getByRole('button', { name: 'سفارش‌های کلان' }).click()
    await page.getByRole('button', { name: /گزینه‌های نمای/ }).click()
    await page.getByRole('menuitem', { name: 'حذف نما' }).click()
    await expect(
      page.getByText('این نما برای همهٔ تیم حذف می‌شود.'),
    ).toBeVisible()
    await page.getByRole('button', { name: 'حذف نما' }).click()
    await expect(
      page.getByRole('button', { name: 'سفارش‌های کلان' }),
    ).toHaveCount(0)
  })
})
