import { expect, test } from '@playwright/test'

import { bodyRows, expectNoAxeViolations } from './helpers'

test('discounts list: status, progress, optimistic toggle and create form with unique-code server error', async ({
  page,
}) => {
  await page.goto('/discounts')
  await expect(page.getByRole('heading', { name: 'تخفیف‌ها' })).toBeVisible()
  await expect(bodyRows(page).first()).toBeVisible()
  await expectNoAxeViolations(page)

  // Optimistic inline Switch toggle
  const yaldaRow = bodyRows(page).filter({ hasText: 'YALDA25' })
  const toggle = yaldaRow.getByRole('switch')
  await expect(toggle).toBeChecked()
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await expect(yaldaRow).toContainText('خاموش')

  // Navigate to new discount form
  await page.getByRole('link', { name: /تخفیف جدید/ }).click()
  await expect(page).toHaveURL(/\/discounts\/new$/)
  // The URL changes before the form replaces the list.
  await expect(page.getByLabel('کد تخفیف')).toBeVisible()
  await expectNoAxeViolations(page)

  // Live preview updates as we type, and duplicate code triggers 422 field error
  await page.getByLabel('کد تخفیف').fill('YALDA25')
  await page.getByLabel('عنوان کمپین').fill('کمپین آزمایشی بهار')
  await expect(page.getByText('کمپین آزمایشی بهار')).toBeVisible()

  await page.getByRole('button', { name: 'ساخت کد تخفیف' }).click()
  await expect(page.getByText('این کد تخفیف قبلاً ثبت شده است.')).toBeVisible()

  // Generate unique code (clears server error)
  await page.getByRole('button', { name: 'ساخت خودکار' }).click()
  const generatedCode = await page.getByLabel('کد تخفیف').inputValue()
  expect(generatedCode).toMatch(/^[A-Z]+-[A-Z0-9]{4}$/)

  // Switch discount type to fixed amount -> MoneyInput appears
  await page.getByRole('radio', { name: 'مبلغ ثابت' }).click()
  await expect(page.getByLabel('مبلغ تخفیف')).toBeVisible()

  await page.getByRole('button', { name: 'ساخت کد تخفیف' }).click()
  await expect(page).toHaveURL(/\/discounts$/)
  await expect(
    page.getByRole('link', { name: generatedCode, exact: true }),
  ).toBeVisible()
})
