import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from './helpers'

test('settings vertical menu routes: general, notifications, security, team and roles pass axe', async ({
  page,
}) => {
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'تنظیمات' })).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'بخش‌های صفحه' })
  await expect(nav.getByText('فروشگاه')).toBeVisible()
  await expect(nav.getByText('دسترسی و امنیت')).toBeVisible()
  await expect(page.getByLabel('نام فارسی فروشگاه')).toHaveValue(
    'فروشگاه بنیاد',
  )
  await expectNoAxeViolations(page)

  // Notifications route
  await nav.getByRole('link', { name: 'اعلان‌ها' }).click()
  await expect(page).toHaveURL(/\/settings\/notifications$/)
  await expect(page.getByRole('switch', { name: /سفارش جدید/ })).toBeVisible()
  await expectNoAxeViolations(page)

  // Security route: masked demo API key + active sessions
  await nav.getByRole('link', { name: 'امنیت' }).click()
  await expect(page).toHaveURL(/\/settings\/security$/)
  await expect(page.getByText('demo_key_••••••••••••0001')).toBeVisible()
  await page.getByRole('button', { name: 'نمایش کلید' }).click()
  await expect(page.getByText('demo_key_not_a_secret_0001')).toBeVisible()
  await expect(page.getByText('نشست‌های فعال')).toBeVisible()
  await expectNoAxeViolations(page)

  // Team route (manager sees read-only notice)
  await nav.getByRole('link', { name: 'تیم' }).click()
  await expect(page).toHaveURL(/\/settings\/team$/)
  await expect(page.getByText('دسترسی فقط خواندنی')).toBeVisible()
  await expect(page.getByText('مهدی فراهانی')).toBeVisible()
  await expectNoAxeViolations(page)

  // Roles route (permission matrix)
  await nav.getByRole('link', { name: 'نقش‌ها' }).click()
  await expect(page).toHaveURL(/\/settings\/roles$/)
  await expect(page.getByText('ماتریس دسترسی‌ها')).toBeVisible()
  await expect(page.getByText('مشاهدهٔ سفارش‌ها')).toBeVisible()
  await expectNoAxeViolations(page)
})

test('settings team & roles editable for admin role', async ({ page }) => {
  // Sign in as Super Admin via /login one-press role button
  await page.goto('/login?redirect=/settings/team')
  await page.getByRole('button', { name: /ادمین کل/ }).click()
  await expect(page).toHaveURL(/\/settings\/team$/)

  // Invite a new member via FormDialog
  await page.getByRole('button', { name: 'دعوت عضو جدید' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('ایمیل').fill('new.teammate@bonyad.example')
  await dialog.getByRole('button', { name: 'ارسال دعوت‌نامه' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('new.teammate@bonyad.example')).toBeVisible()
  await expectNoAxeViolations(page)

  // Roles matrix is editable for non-locked roles
  await page
    .getByRole('navigation', { name: 'بخش‌های صفحه' })
    .getByRole('link', { name: 'نقش‌ها' })
    .click()
  await expect(page).toHaveURL(/\/settings\/roles$/)
  const checkbox = page.getByRole('checkbox', {
    name: /مشاهدهٔ گزارش‌های مدیریتی.*مدیر فروشگاه/,
  })
  await expect(checkbox).toBeVisible()
  await checkbox.click()
  await expect(checkbox).toBeChecked()
  await expectNoAxeViolations(page)
})

test('the header of the permission matrix stays in place while its rows scroll', async ({
  page,
}) => {
  await page.goto('/settings/roles')
  const matrix = page.getByRole('region', { name: 'ماتریس دسترسی‌ها' })
  const header = matrix.locator('thead')
  await expect(header).toBeVisible()
  const before = await header.boundingBox()

  const scrolled = await matrix.evaluate((element) => {
    element.scrollTop = 200
    return element.scrollTop
  })
  expect(scrolled).toBeGreaterThan(0)
  expect((await header.boundingBox())?.y).toBeCloseTo(before!.y, 0)
})

test('a highlighted menu item keeps the colours of its avatar and badge', async ({
  page,
}) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: /نیما کاظمی/ }).click()
  const item = page.getByRole('menuitemradio', { name: /مهدی فراهانی/ })
  const colours = () =>
    item.evaluate((element) =>
      [
        ...element.querySelectorAll(
          '[data-slot=avatar-fallback], [data-slot=badge]',
        ),
      ].map((child) => getComputedStyle(child).color),
    )
  const before = await colours()
  expect(before).toHaveLength(2)
  await item.focus()
  await expect(item).toBeFocused()
  expect(await colours()).toEqual(before)
})

test('on a phone the roles page shows one role at a time, with no inner scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  await page.getByRole('button', { name: /نیما کاظمی/ }).click()
  await page.getByRole('menuitemradio', { name: /مهدی فراهانی/ }).click()
  await page.getByRole('button', { name: /مهدی فراهانی/ }).click()
  await page.getByRole('menuitem', { name: 'تنظیمات' }).click()
  await page.getByRole('combobox', { name: 'بخش‌های صفحه' }).click()
  await page.getByRole('option', { name: 'نقش‌ها' }).click()

  const reports = page.getByRole('switch', {
    name: /مشاهدهٔ گزارش‌های مدیریتی.*مدیر فروشگاه/,
  })
  await expect(reports).not.toBeChecked()
  await reports.click()
  await expect(reports).toBeChecked()
  await expect(page.getByRole('table')).toHaveCount(0)
  await expectNoAxeViolations(page)

  // The locked role says why, and has nothing to switch.
  await page.getByRole('tab', { name: 'ادمین کل' }).click()
  await expect(page.getByText(/همیشه دسترسی کامل دارد/)).toBeVisible()
  await expect(page.getByRole('switch')).toHaveCount(0)
})

test('the header and the second menu stay in place when the section changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1720, height: 900 })
  await page.goto('/settings')
  const nav = page.getByRole('navigation', { name: 'بخش‌های صفحه' })
  await expect(page.getByLabel('نام فارسی فروشگاه')).toBeVisible()
  const before = await nav.boundingBox()

  for (const name of ['اعلان‌ها', 'امنیت', 'تیم', 'نقش‌ها']) {
    const link = nav.getByRole('link', { name })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'page')
    expect(await nav.boundingBox()).toEqual(before)
  }
})

test('the brand colour changes the email preview and is saved', async ({
  page,
}) => {
  await page.goto('/settings')
  const code = page.getByRole('textbox', { name: 'کد رنگ' })
  const header = page
    .getByRole('figure', { name: 'پیش‌نمایش ایمیل' })
    .getByText('فروشگاه بنیاد')
  await expect(header).toHaveCSS('background-color', 'rgb(37, 99, 235)')
  await code.fill('#fde047')
  await code.press('Enter')
  await expect(header).toHaveCSS('background-color', 'rgb(253, 224, 71)')
  // The text stays readable on a light colour.
  await expectNoAxeViolations(page)

  await page.getByRole('button', { name: 'ذخیره' }).click()
  await expect(page.getByText('تنظیمات ذخیره شد.')).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'بخش‌های صفحه' })
  await nav.getByRole('link', { name: 'اعلان‌ها' }).click()
  await nav.getByRole('link', { name: 'عمومی' }).click()
  await expect(code).toHaveValue('#fde047')
})

test('quiet hours need two different times, and hide when they are off', async ({
  page,
}) => {
  await page.goto('/settings/notifications')
  const from = page.getByRole('group', { name: 'از ساعت' })
  const to = page.getByRole('group', { name: 'تا ساعت' })
  await to.getByRole('spinbutton', { name: 'ساعت' }).click()
  await page.keyboard.type('2200')
  await expect(
    page.getByText('پایان باید با شروع فرق داشته باشد.'),
  ).toBeVisible()
  await expectNoAxeViolations(page)

  await to.getByRole('spinbutton', { name: 'ساعت' }).click()
  await page.keyboard.type('0615')
  await expect(
    page.getByText('پایان باید با شروع فرق داشته باشد.'),
  ).toBeHidden()
  await page.getByRole('button', { name: 'ذخیره' }).click()
  await expect(page.getByText('تنظیمات ذخیره شد.')).toBeVisible()

  await page.getByRole('switch', { name: 'ساعت‌های سکوت' }).click()
  await expect(from).toBeHidden()
  await expect(to).toBeHidden()
})
