import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from './helpers'

test('a customer gets any city and a typed birthday, which the profile shows', async ({
  page,
}) => {
  await page.goto('/customers')
  await page.getByRole('button', { name: 'مشتری جدید' }).click()
  const dialog = page.getByRole('dialog', { name: 'مشتری جدید' })
  await dialog.getByRole('textbox', { name: 'نام (فارسی)' }).fill('لیلا نمونه')
  await dialog
    .getByRole('textbox', { name: 'نام (انگلیسی)' })
    .fill('Leila Sample')
  await dialog.getByRole('textbox', { name: 'ایمیل' }).fill('leila@example.com')
  await dialog.getByRole('textbox', { name: 'تلفن' }).fill('+98 912 000 0000')

  // A suggestion, then a city that is not one of them.
  const city = dialog.getByRole('combobox', { name: 'شهر' })
  await city.fill('شی')
  await page.getByRole('option', { name: 'شیراز' }).click()
  await expect(city).toHaveValue('شیراز')
  await city.fill('یزد')
  await expect(page.getByRole('option')).toHaveCount(0)

  // A date after today is refused.
  const birthday = dialog.getByRole('group', { name: 'تاریخ تولد' })
  await birthday.getByRole('spinbutton', { name: 'سال' }).click()
  await page.keyboard.type('14990101')
  await expect(
    dialog.getByText('تاریخ تولد نمی‌تواند در آینده باشد'),
  ).toBeVisible()
  await birthday.getByRole('spinbutton', { name: 'سال' }).click()
  await page.keyboard.type('13700215')
  await expect(
    dialog.getByText('تاریخ تولد نمی‌تواند در آینده باشد'),
  ).toBeHidden()
  await expectNoAxeViolations(page)

  await dialog.getByRole('button', { name: 'ذخیره' }).click()
  await expect(dialog).toBeHidden()
  await page.getByRole('searchbox', { name: 'جستجو' }).fill('لیلا نمونه')
  await page.getByRole('link', { name: 'لیلا نمونه' }).first().click()
  await expect(page.getByText('یزد')).toBeVisible()
  await expect(page.getByText('۱۵ اردیبهشت ۱۳۷۰')).toBeVisible()
})

test('a birthday with a part cleared is not lost by saving', async ({
  page,
}) => {
  await page.goto('/customers')
  await page.getByRole('button', { name: 'مشتری جدید' }).click()
  const dialog = page.getByRole('dialog', { name: 'مشتری جدید' })
  await dialog.getByRole('textbox', { name: 'نام (فارسی)' }).fill('لیلا نمونه')
  await dialog
    .getByRole('textbox', { name: 'نام (انگلیسی)' })
    .fill('Leila Sample')
  await dialog.getByRole('textbox', { name: 'ایمیل' }).fill('leila@example.com')
  await dialog.getByRole('textbox', { name: 'تلفن' }).fill('+98 912 000 0000')
  await dialog.getByRole('combobox', { name: 'شهر' }).fill('یزد')
  const birthday = dialog.getByRole('group', { name: 'تاریخ تولد' })
  await birthday.getByRole('spinbutton', { name: 'سال' }).click()
  await page.keyboard.type('13700215')

  await birthday.getByRole('spinbutton', { name: 'روز' }).click()
  await page.keyboard.press('Backspace')
  await dialog.getByRole('button', { name: 'ذخیره' }).click()
  await expect(dialog.getByText('تاریخ را کامل وارد کنید')).toBeVisible()

  await birthday.getByRole('spinbutton', { name: 'روز' }).click()
  await page.keyboard.type('16')
  await dialog.getByRole('button', { name: 'ذخیره' }).click()
  await expect(dialog).toBeHidden()
})
