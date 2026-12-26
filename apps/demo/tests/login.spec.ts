import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from './helpers'

test('login: credentials to OTP flow, safe redirect, and one-press role sign-in', async ({
  page,
}) => {
  await page.goto('/login?redirect=/orders')
  await expect(
    page.getByRole('heading', { name: 'ورود به پنل نمونه' }),
  ).toBeVisible()
  await expect(page.getByText('این یک محیط نمایشی است')).toBeVisible()
  await expectNoAxeViolations(page)

  // Step 1: email + password
  await page.getByLabel('ایمیل').fill('nima@bonyad.example')
  await page.getByRole('textbox', { name: 'رمز عبور' }).fill('demo1234')
  await page.getByRole('button', { name: 'ادامه' }).click()

  // Step 2: OTP with countdown
  await expect(
    page.getByRole('heading', { name: 'تأیید کد یک‌بارمصرف' }),
  ).toBeVisible()
  await expect(page.getByText(/ارسال دوباره تا/)).toBeVisible()
  await expectNoAxeViolations(page)

  // Enter any 6-digit code -> redirects safely to /orders
  await page.getByRole('textbox', { name: 'کد تأیید ۶ رقمی' }).fill('123456')
  await expect(page).toHaveURL(/\/orders$/)
})

test('login: ignores unsafe external redirect and supports one-press admin sign-in', async ({
  page,
}) => {
  await page.goto('/login?redirect=//evil.example/phish')
  await page.getByRole('button', { name: /ادمین کل/ }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
})
