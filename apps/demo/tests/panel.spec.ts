import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const bodyRows = (page: Page) =>
  page.locator('[data-slot="data-table"] tbody tr')
const search = (page: Page) =>
  Object.fromEntries(new URL(page.url()).searchParams)

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({
    page: page as unknown as ConstructorParameters<
      typeof AxeBuilder
    >[0]['page'],
  }).analyze()
  expect(
    violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    ),
  ).toEqual([])
}

/** TanStack Hotkeys' `Mod` in this browser: Playwright's Safari says it is a Mac on every system. */
const mod = (page: Page) =>
  page.evaluate(() =>
    /mac/i.test(navigator.platform + navigator.userAgent) ? 'Meta' : 'Control',
  )

test.describe('orders list (offset)', () => {
  test('loads a page, sorts, searches, filters and pages through the URL', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(page.getByRole('heading', { name: 'سفارش‌ها' })).toBeVisible()
    await expect(bodyRows(page)).toHaveCount(10)
    await expect(page.getByText(/صفحهٔ ۱ از ۱۴/)).toBeVisible()
    await expectNoAxeViolations(page)

    await page.getByRole('button', { name: /^مبلغ/ }).click()
    await page.getByRole('menuitem', { name: 'صعودی' }).click()
    await expect.poll(() => search(page)).toEqual({ sort: 'total' })

    await page.getByRole('searchbox', { name: 'جستجو' }).fill('ORD-101')
    await expect
      .poll(() => search(page))
      .toEqual({ sort: 'total', q: 'ORD-101' })
    await expect(bodyRows(page)).toHaveCount(10)

    await page.getByRole('button', { name: 'وضعیت' }).click()
    await page.getByRole('option', { name: 'پرداخت‌شده' }).click()
    await page.keyboard.press('Escape')
    await expect.poll(() => search(page).status).toBe('["paid"]')
    await expect(bodyRows(page).filter({ hasText: 'در انتظار' })).toHaveCount(0)

    await page.getByRole('button', { name: 'پاک کردن فیلترها' }).first().click()
    await expect.poll(() => search(page)).toEqual({ sort: 'total' })
    await page.getByRole('button', { name: 'صفحهٔ بعد' }).click()
    await expect.poll(() => search(page)).toEqual({ sort: 'total', page: '2' })
    await expect(page.getByText(/صفحهٔ ۲ از ۱۴/)).toBeVisible()
  })

  test('deletes the selected rows after a confirmation', async ({ page }) => {
    await page.goto('/orders?status=["pending"]')
    await expect(bodyRows(page)).toHaveCount(10)
    const codes = await bodyRows(page)
      .locator('td:nth-child(2)')
      .allInnerTexts()
    await page.getByRole('checkbox', { name: 'انتخاب ردیف' }).nth(0).click()
    await page.getByRole('checkbox', { name: 'انتخاب ردیف' }).nth(1).click()
    const bar = page.getByRole('region', { name: 'عملیات گروهی' })
    await expect(bar).toContainText('۲ ردیف انتخاب شده')
    await bar.getByRole('button', { name: 'حذف' }).click()
    const dialog = page.getByRole('alertdialog', { name: 'حذف گروهی' })
    await expect(dialog).toContainText(codes[0])
    await dialog.getByRole('button', { name: 'حذف همه' }).click()
    await expect(page.getByText('سفارش‌ها حذف شدند.')).toBeVisible()
    await expect(bar).toBeHidden()
    await expect(page.getByText(codes[0], { exact: true })).toBeHidden()
  })

  test('shows a server refusal inside the confirm dialog', async ({ page }) => {
    await page.goto('/orders?status=["shipped"]')
    await expect(bodyRows(page).first()).toBeVisible()
    await bodyRows(page).first().getByRole('button', { name: /^حذف/ }).click()
    const dialog = page.getByRole('alertdialog', { name: 'حذف سفارش' })
    await dialog.getByRole('button', { name: 'حذف' }).click()
    await expect(dialog.getByRole('alert')).toContainText(
      'سفارش ارسال‌شده را نمی‌توان حذف کرد.',
    )
  })
})

test('form page: a server error lands on its field', async ({ page }) => {
  await page.goto('/orders/new')
  await expect(
    page.getByRole('navigation', { name: /breadcrumb/i }),
  ).toContainText('سفارش‌ها')
  await page.getByRole('textbox', { name: 'کد سفارش' }).fill('ORD-1000')
  await page.getByRole('textbox', { name: 'مشتری' }).fill('سارا محمدی')
  await page.getByRole('spinbutton', { name: 'مبلغ' }).fill('۲۵۰۰۰۰')
  await page.getByRole('button', { name: /تاریخ ثبت/ }).click()
  await page
    .getByRole('grid')
    .getByRole('button')
    .filter({ hasText: /^۱۰$/ })
    .first()
    .click()
  await page.getByRole('textbox', { name: 'کالا' }).fill('کتاب')
  await expectNoAxeViolations(page)
  await page.getByRole('button', { name: 'ذخیره' }).click()
  await expect(page.getByText('این کد قبلاً ثبت شده است.')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'کد سفارش' })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
})

test('form dialog: quick create from the list', async ({ page }) => {
  await page.goto('/orders')
  await page.getByRole('button', { name: 'ثبت سریع' }).click()
  const dialog = page.getByRole('dialog', { name: 'ثبت سریع سفارش' })
  await dialog.getByRole('textbox', { name: 'کد سفارش' }).fill('ORD-9001')
  await dialog.getByRole('textbox', { name: 'مشتری' }).fill('سارا محمدی')
  await dialog.getByRole('spinbutton', { name: 'مبلغ' }).fill('120000')
  await dialog.getByRole('button', { name: /تاریخ ثبت/ }).click()
  await page
    .getByRole('grid')
    .getByRole('button')
    .filter({ hasText: /^۱۲$/ })
    .first()
    .click()
  await dialog.getByRole('textbox', { name: 'کالا' }).fill('ماگ')
  await dialog.getByRole('button', { name: 'ذخیره' }).click()
  await expect(page.getByText('سفارش ثبت شد.')).toBeVisible()
  await expect(dialog).toBeHidden()
})

test('order page: tabs are routes', async ({ page }) => {
  await page.goto('/orders/1')
  await expect(
    page.getByRole('heading', { name: 'سفارش ORD-1000' }),
  ).toBeVisible()
  await expect(page.getByRole('tab', { name: 'خلاصه' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expectNoAxeViolations(page)
  await page.getByRole('tab', { name: 'اقلام' }).click()
  await expect(page).toHaveURL(/\/orders\/1\/items$/)
  await expect(page.locator('[data-slot="data-table"]')).toContainText('کتاب')
  await page.getByRole('tab', { name: 'ویرایش' }).click()
  await expect(page.getByRole('textbox', { name: 'کد سفارش' })).toHaveValue(
    'ORD-1000',
  )
  const trail = page.getByRole('navigation', { name: /breadcrumb/i })
  await expect(trail).toContainText('سفارش‌ها')
  await expect(trail).toContainText('ویرایش')
})

test('logs list (cursor): next, previous and a filter', async ({ page }) => {
  await page.goto('/logs')
  await expect(bodyRows(page)).toHaveCount(20)
  await expect(bodyRows(page).first()).toContainText('رویداد شماره 250')
  await expect(page.getByRole('button', { name: 'قبلی' })).toBeDisabled()
  await expectNoAxeViolations(page)
  await page.getByRole('button', { name: 'بعدی' }).click()
  await expect(bodyRows(page).first()).toContainText('رویداد شماره 230')
  // TanStack Router writes a numeric-looking string as JSON, so it reads back as a string.
  expect(search(page).cursor).toBe('"231"')
  await page.getByRole('button', { name: 'قبلی' }).click()
  await expect.poll(() => search(page)).toEqual({})
  await page.getByRole('combobox', { name: 'سطح' }).click()
  await page.getByRole('option', { name: 'خطا' }).click()
  await expect.poll(() => search(page)).toEqual({ level: 'error' })
  await expect(bodyRows(page).filter({ hasText: 'هشدار' })).toHaveCount(0)
})

test('a denied route shows «access denied» inside the panel', async ({
  page,
}) => {
  await page.goto('/reports')
  await expect(page.getByText('دسترسی ندارید')).toBeVisible()
  await expect(page.getByRole('link', { name: 'سفارش‌ها' })).toBeVisible()
  await expectNoAxeViolations(page)
})

test.describe('mobile card mode and filter drawer', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('status tabs stay on one row, filter the list and show the selected one', async ({
    page,
  }) => {
    await page.goto('/orders?status=["cancelled"]')
    const strip = page.getByRole('group', { name: 'خلاصهٔ سفارش‌ها' })
    const tabs = strip.getByRole('button')
    await expect(tabs).toHaveCount(5)
    // The last tab starts off-screen: a deep link scrolls the row to it.
    await expect(strip.getByRole('button', { pressed: true })).toBeInViewport({
      ratio: 1,
    })
    const tops = await tabs.evaluateAll((all) =>
      all.map((tab) => tab.getBoundingClientRect().top),
    )
    expect(new Set(tops).size).toBe(1)

    await tabs.filter({ hasText: 'پرداخت‌شده' }).click()
    await expect.poll(() => search(page).status).toBe('["paid"]')
    await tabs.filter({ hasText: 'همه' }).click()
    await expect.poll(() => search(page)).toEqual({})
  })

  test('orders list renders cards, filters via drawer and chips, sorts and selects all', async ({
    page,
  }) => {
    await page.goto('/orders')
    const table = page.locator('[data-slot="data-table"]')
    await expect(table).toHaveAttribute('data-layout', 'cards')
    const cards = page.locator('[data-slot="data-table-card"]')
    await expect(cards).toHaveCount(10)
    await expect(page.locator('[data-slot="data-table"] table')).toHaveCount(0)
    await expectNoAxeViolations(page)

    // Open mobile filter drawer and pick a status checkbox.
    await page.getByRole('button', { name: 'فیلترها' }).click()
    const drawer = page.getByRole('dialog', { name: 'فیلترها' })
    await expect(drawer).toBeVisible()
    await expectNoAxeViolations(page)
    await drawer.getByRole('checkbox', { name: 'پرداخت‌شده' }).click()
    await expect.poll(() => search(page).status).toBe('["paid"]')
    await drawer.getByRole('button', { name: /^نمایش/ }).click()
    await expect(drawer).toBeHidden()

    // Active count badge updates on the filter trigger and chip renders below.
    await expect(
      page.getByRole('button', { name: 'فیلترها، ۱ فعال' }),
    ).toBeVisible()
    const chip = page.getByRole('button', {
      name: 'حذف فیلتر وضعیت: پرداخت‌شده',
    })
    await expect(chip).toBeVisible()
    await expect(cards.filter({ hasText: 'در انتظار' })).toHaveCount(0)
    await expectNoAxeViolations(page)

    // Removing the chip clears the filter immediately.
    await chip.click()
    await expect.poll(() => search(page)).toEqual({})
    await expect(chip).toBeHidden()

    // Inline search box + clear button work on mobile.
    const searchBox = page.getByRole('searchbox', { name: 'جستجو' })
    await searchBox.fill('ORD-101')
    await expect.poll(() => search(page)).toEqual({ q: 'ORD-101' })
    await page.getByRole('button', { name: 'پاک کردن', exact: true }).click()
    await expect.poll(() => search(page)).toEqual({})

    // Sort select updates ?sort= and reorders cards.
    await page.getByRole('combobox', { name: 'مرتب‌سازی' }).click()
    await page.getByRole('option', { name: 'مبلغ، صعودی' }).click()
    await expect.poll(() => search(page)).toEqual({ sort: 'total' })
    // The rows of the search above stay until the new ones arrive.
    await expect(cards).toHaveCount(10)

    // Select-all selects every card on the page and shows the floating selection bar.
    await page
      .getByRole('checkbox', { name: 'انتخاب همهٔ ردیف‌های این صفحه' })
      .click()
    await expect(cards.first()).toHaveAttribute('data-state', 'selected')
    const bar = page.getByRole('region', { name: 'عملیات گروهی' })
    await expect(bar).toContainText('۱۰ ردیف انتخاب شده')
  })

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

test.describe('bilingual demo, dashboard, CRM, products, settings & roles', () => {
  test('dashboard renders charts & KPIs and switches live between Persian RTL and English LTR', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.getByRole('heading', { name: 'داشبورد' })).toBeVisible()
    await expect(page.locator('[data-slot="chart"]')).toHaveCount(2)
    await expectNoAxeViolations(page)

    // Switch live to English (LTR)
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Orders', exact: true }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Customers', exact: true }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Products', exact: true }),
    ).toBeVisible()
    await expectNoAxeViolations(page)

    // Navigate to Orders in English and verify translated headers, filters, currency unit and tabs
    await page.getByRole('link', { name: 'Orders', exact: true }).click()
    await expect(page).toHaveURL(/\/orders$/)
    await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()
    await expect(page.getByRole('searchbox', { name: 'Search' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Status' })).toBeVisible()
    await expect(bodyRows(page).first()).toContainText('Toman')
    await expectNoAxeViolations(page)

    // Switch back to Persian (RTL)
    await page.getByRole('button', { name: 'فارسی' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('heading', { name: 'سفارش‌ها' })).toBeVisible()
  })

  test('customers CRM: table, filters, modal and tabbed detail pass axe', async ({
    page,
  }) => {
    await page.goto('/customers')
    await expect(page.getByRole('heading', { name: 'مشتریان' })).toBeVisible()
    await expect(bodyRows(page)).toHaveCount(10)
    await expectNoAxeViolations(page)

    await page.goto('/customers/1')
    await expect(page.getByRole('tab', { name: 'نمای کلی' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expectNoAxeViolations(page)
    await page.getByRole('tab', { name: 'سفارش‌ها' }).click()
    await expect(page).toHaveURL(/\/customers\/1\/orders$/)
    await expect(page.locator('[data-slot="data-table"]')).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test('products catalog: table/grid view toggle and add dialog pass axe', async ({
    page,
  }) => {
    await page.goto('/products')
    await expect(page.getByRole('heading', { name: 'محصولات' })).toBeVisible()
    await expect(bodyRows(page)).toHaveCount(12)
    await expectNoAxeViolations(page)

    // Switch to grid view
    await page.getByRole('button', { name: 'نمای شبکه' }).click()
    await expect(page.locator('[data-slot="data-table"]')).toHaveCount(0)
    await expectNoAxeViolations(page)
  })

  test('settings page: tabs render and pass axe', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.getByRole('heading', { name: 'تنظیمات' })).toBeVisible()
    await expectNoAxeViolations(page)

    await page.getByRole('tab', { name: 'اعلان‌ها' }).click()
    await expectNoAxeViolations(page)

    await page.getByRole('tab', { name: 'امنیت' }).click()
    await expectNoAxeViolations(page)
  })

  test('role switcher unlocks executive reports live and command palette navigates', async ({
    page,
  }) => {
    await page.goto('/reports')
    await expect(page.getByText('دسترسی ندارید')).toBeVisible()

    // Switch to Super Admin role via RoleSwitcher
    await page.getByRole('button', { name: /نیما کاظمی/ }).click()
    await page.getByRole('menuitemradio', { name: /مهدی فراهانی/ }).click()

    await expect(page.getByRole('heading', { name: 'گزارش‌ها' })).toBeVisible()
    await expect(page.locator('[data-slot="chart"]')).toHaveCount(1)
    await expectNoAxeViolations(page)

    // Open command palette and jump to Settings
    await page.getByRole('button', { name: 'جستجو یا فرمان' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog
      .getByPlaceholder('نام صفحه یا فرمان را بنویسید…')
      .fill('تنظیمات')
    await dialog.getByRole('option', { name: 'تنظیمات' }).click()
    await expect(page).toHaveURL(/\/settings$/)
  })
})

test.describe('keyboard shortcuts', () => {
  test('rows, selection, search and route sequences on a list', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)

    await page.keyboard.press('j')
    await page.keyboard.press('j')
    await expect(bodyRows(page).nth(1)).toBeFocused()
    await page.keyboard.press('k')
    await expect(bodyRows(page).nth(0)).toBeFocused()
    await page.keyboard.press('x')
    const selection = page.getByRole('region', { name: 'عملیات گروهی' })
    await expect(selection).toContainText('۱ ردیف انتخاب شده')
    await page.keyboard.press('Escape')
    await expect(selection).toBeHidden()

    await page.keyboard.press('/')
    await expect(page.getByRole('searchbox', { name: 'جستجو' })).toBeFocused()
    // Typing in the box stays typing.
    await page.keyboard.type('gd')
    await expect(page).toHaveURL(/\/orders/)
    await page.getByRole('searchbox', { name: 'جستجو' }).blur()

    await page.keyboard.press('g')
    await page.keyboard.press('d')
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test('? lists the page’s shortcuts; Mod+K runs one from the palette', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)

    await page.keyboard.press('?')
    const help = page.getByRole('dialog', { name: 'میانبرهای صفحه‌کلید' })
    await expect(help).toBeVisible()
    await expect(help.getByText('ثبت سریع', { exact: true })).toBeVisible()
    await expect(help.getByText('رفتن به سفارش‌ها')).toBeVisible()
    await expect(help.getByText('ردیف بعد')).toBeVisible()
    // Let the open animation finish before checking contrast.
    await help.evaluate((el) =>
      Promise.all(
        el
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished),
      ),
    )
    await expectNoAxeViolations(page)
    // The page's shortcuts pause behind it.
    await page.keyboard.press('j')
    await page.keyboard.press('Escape')
    await expect(help).toBeHidden()

    await page.keyboard.press(`${await mod(page)}+k`)
    const palette = page.getByRole('dialog')
    await expect(palette).toBeVisible()
    await palette
      .getByPlaceholder('نام صفحه یا فرمان را بنویسید…')
      .fill('جستجو در فهرست')
    await palette.getByRole('option', { name: /جستجو در فهرست/ }).click()
    await expect(palette).toBeHidden()
    await expect(page.getByRole('searchbox', { name: 'جستجو' })).toBeFocused()
  })

  test('C opens quick create; Mod+S submits the form in the dialog', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)
    await page.keyboard.press('c')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('textbox').first().focus()
    await page.keyboard.press(`${await mod(page)}+s`)
    await expect(
      dialog.locator('[data-slot="field-error"]').first(),
    ).toBeVisible()
  })

  test('G 2 opens a sibling tab of the open order', async ({ page }) => {
    await page.goto('/orders')
    await bodyRows(page).first().getByRole('link').first().click()
    await expect(page).toHaveURL(/\/orders\/[^/]+$/)
    await expect(page.getByRole('tab', { name: 'اقلام' })).toBeVisible()
    await page.keyboard.press('g')
    await page.keyboard.press('2')
    await expect(page).toHaveURL(/\/orders\/[^/]+\/items$/)
  })
})

test.describe('panel shell', () => {
  const content = (page: Page) => page.locator('[data-slot="main-content"]')
  const scrollTop = (page: Page) => content(page).evaluate((el) => el.scrollTop)

  test('opens a new page at its top, and Back returns to the scroll position', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    await page.goto('/dashboard')
    const menu = page.getByRole('navigation', { name: 'منوی اصلی' })
    await expect(page.getByText('سفارش‌های اخیر')).toBeVisible()
    await menu.getByRole('link', { name: 'سفارش‌ها' }).click()
    await expect(bodyRows(page)).toHaveCount(10)

    await content(page).evaluate((el) => el.scrollTo(0, 300))
    await expect.poll(() => scrollTop(page)).toBe(300)
    await menu.getByRole('link', { name: 'داشبورد' }).click()
    await expect(page.getByText('سفارش‌های اخیر')).toBeVisible()
    await expect.poll(() => scrollTop(page)).toBe(0)

    await page.goBack()
    await expect(bodyRows(page)).toHaveCount(10)
    await expect.poll(() => scrollTop(page)).toBe(300)
  })

  test('keeps the scroll position when a list only changes its search', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)
    await page
      .getByRole('button', { name: 'صفحهٔ بعد' })
      .scrollIntoViewIfNeeded()
    const before = await scrollTop(page)
    expect(before).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'صفحهٔ بعد' }).click()
    await expect(page.getByText(/صفحهٔ ۲ از ۱۴/)).toBeVisible()
    expect(await scrollTop(page)).toBeGreaterThan(before - 50)
  })
})

test.describe('fixes found in a real panel', () => {
  test('a failed submit goes to the first invalid field', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 })
    await page.goto('/orders/new')
    const code = page.getByRole('textbox', { name: /کد سفارش/ })
    await expect(code).toBeVisible()
    await page.getByRole('button', { name: 'ذخیره' }).click()
    await expect(code).toBeFocused()
    await expect(code).toBeInViewport()
  })

  test('hidden inputs stay inside the scrolling area', async ({ page }) => {
    // Checkboxes, radios and selects hide an absolute input. Outside the scrolling area's box it
    // overflows the shell, and focusing it scrolls the header away.
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)
    const content = page.locator('[data-slot="main-content"]')
    await content.evaluate((element) => {
      const input = document.createElement('input')
      input.type = 'radio'
      input.id = 'far'
      input.style.cssText = 'position:absolute;margin-top:1500px;opacity:0'
      element.append(input)
      input.focus()
    })
    const inset = page.locator('[data-slot="sidebar-inset"]')
    expect(
      await inset.evaluate((el) => [
        el.scrollTop,
        el.scrollHeight - el.clientHeight,
      ]),
    ).toEqual([0, 0])
    await expect(page.locator('[data-slot="main-header"]')).toBeInViewport()
  })

  test('Persian numbers keep their normal digit width', async ({ page }) => {
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)
    const widths = await page.evaluate(() => {
      const width = (className: string, lang: string) => {
        const span = document.createElement('span')
        span.className = className
        span.lang = lang
        span.textContent = '۱۱۱'
        document.body.append(span)
        const { width: value } = span.getBoundingClientRect()
        span.remove()
        return value
      }
      return [width('tabular-nums', 'fa'), width('', 'fa')]
    })
    expect(widths[0]).toBe(widths[1])
  })

  test('a long badge leaves the card’s actions in the top corner', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/orders')
    const card = page.locator('[data-slot="data-table-card"]').first()
    const header = card.locator('[data-slot="data-table-card-header"]')
    const actions = card.locator('[data-slot="data-table-card-actions"]')
    await expect(actions).toBeVisible()
    await header
      .locator('[data-slot="badge"]')
      .first()
      .evaluate((badge) => {
        badge.textContent = 'در انتظار جمع‌آوری از فروشگاه مرکزی'
      })
    const top = (await header.boundingBox())!.y
    expect((await actions.boundingBox())!.y - top).toBeLessThan(24)
  })
})
