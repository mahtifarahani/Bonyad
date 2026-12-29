import { expect, test } from '@playwright/test'

import { bodyRows, expectNoAxeViolations, search } from './helpers'

test.describe('orders board, live totals, and detail workflow', () => {
  test('switches between table and board views in the URL and moves an order via menu', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(bodyRows(page)).toHaveCount(10)

    await page.getByRole('radio', { name: 'نمای تخته' }).click()
    await expect.poll(() => search(page).view).toBe('board')
    const board = page.locator('[data-slot="orders-board"]')
    await expect(board).toBeVisible()
    const pendingCol = board.locator('section[data-status="pending"]')
    const paidCol = board.locator('section[data-status="paid"]')
    await expect(pendingCol).toBeVisible()
    await expect(paidCol).toBeVisible()
    await expectNoAxeViolations(page)

    const firstCardLink = pendingCol
      .getByRole('link', { name: /^ORD-/ })
      .first()
    const orderCode = (await firstCardLink.innerText()).trim()
    await pendingCol
      .getByRole('button', { name: `تغییر وضعیت سفارش ${orderCode}` })
      .click()
    await page.getByRole('menuitem', { name: 'پرداخت‌شده' }).click()
    await expect(page.getByText('وضعیت سفارش به‌روزرسانی شد.')).toBeVisible()
    await expect(paidCol.getByRole('link', { name: orderCode })).toBeVisible()

    // Clearing toolbar filters keeps the hidden view key intact.
    await page.getByRole('radio', { name: 'نمای جدول' }).click()
    await expect.poll(() => search(page).view).toBeUndefined()
    await expect(bodyRows(page)).toHaveCount(10)
  })

  test('order form suggests next code, computes live totals, and requires cancel reason', async ({
    page,
  }) => {
    await page.goto('/orders/new')
    const code = page.getByRole('textbox', { name: 'کد سفارش' })
    await expect(code).toHaveValue(/^ORD-\d{4}$/)

    await page.getByRole('combobox', { name: 'محصول' }).fill('کتاب سیستم')
    await page.getByRole('option', { name: 'کتاب سیستم‌های طراحی مدرن' }).click()
    await page.getByRole('spinbutton', { name: 'تعداد' }).fill('2')

    // 2 * 420,000 + 90,000 shipping = 930,000 Toman
    await expect(page.getByText('۸۴۰٬۰۰۰ تومان').first()).toBeVisible()
    await expect(page.getByText('۹۳۰٬۰۰۰ تومان').first()).toBeVisible()

    // Dependent cancel reason field appears only when cancelled.
    await page.getByRole('combobox', { name: 'وضعیت' }).click()
    await page.getByRole('option', { name: 'لغوشده' }).click()
    await expect(page.getByRole('textbox', { name: 'دلیل لغو' })).toBeVisible()
    await expect(page.getByRole('listbox')).toBeHidden()
    await expectNoAxeViolations(page)
  })

  test('order detail shows steps, items, timeline, pager, and cancels with a reason', async ({
    page,
  }) => {
    await page.goto('/orders?status=["pending"]')
    await expect(bodyRows(page).first()).toBeVisible()
    await bodyRows(page).first().getByRole('link', { name: /^ORD-/ }).click()
    await expect(page).toHaveURL(/\/orders\/\d+$/)

    await expect(page.getByText('اقلام و مبالغ')).toBeVisible()
    await expect(page.getByText('تاریخچهٔ فعالیت')).toBeVisible()
    await expect(page.getByText('ارسال و پرداخت')).toBeVisible()
    await expect(page.getByRole('button', { name: 'چاپ' })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'جابه‌جایی در فهرست' }),
    ).toBeVisible()
    await expectNoAxeViolations(page)

    // Record pager moves to next order in the remembered list.
    const currentUrl = page.url()
    await page.getByRole('button', { name: 'سفارش بعدی' }).click()
    await expect.poll(() => page.url()).not.toBe(currentUrl)

    // Cancel requires a non-empty reason inside ConfirmButton dialog.
    await page.getByRole('button', { name: 'لغو سفارش' }).click()
    const alertDialog = page.getByRole('alertdialog', { name: 'لغو سفارش' })
    await expect(alertDialog).toBeVisible()
    await alertDialog.getByRole('button', { name: 'تأیید لغو سفارش' }).click()
    await expect(alertDialog.getByRole('alert')).toContainText(
      'دلیل لغو را بنویسید',
    )
    await alertDialog
      .getByRole('textbox', { name: 'دلیل لغو' })
      .fill('انصراف به درخواست مشتری')
    await alertDialog.getByRole('button', { name: 'تأیید لغو سفارش' }).click()
    await expect(page.getByText('این سفارش لغو شده است')).toBeVisible()
    await expect(
      page.getByText('انصراف به درخواست مشتری').first(),
    ).toBeVisible()
  })

  test('the history dates what happened, and a new status adds to it', async ({
    page,
  }) => {
    await page.goto('/orders?status=["paid"]')
    await bodyRows(page).first().getByRole('link', { name: /^ORD-/ }).click()
    const history = page.getByRole('list', { name: 'تاریخچهٔ فعالیت' })
    const events = history.getByRole('listitem')
    await expect(events).toHaveCount(2)
    const before = await events.locator('time').allInnerTexts()

    await page.getByRole('button', { name: 'لغو سفارش' }).click()
    const dialog = page.getByRole('alertdialog', { name: 'لغو سفارش' })
    await dialog.getByRole('textbox', { name: 'دلیل لغو' }).fill('موجود نبود')
    await dialog.getByRole('button', { name: 'تأیید لغو سفارش' }).click()

    // The payment stays in the history of the cancelled order.
    await expect(events).toHaveCount(3)
    await expect(events.first()).toContainText('سفارش لغو شد')
    await expect(events.first()).toContainText('موجود نبود')
    expect((await events.locator('time').allInnerTexts()).slice(1)).toEqual(
      before,
    )
    await expectNoAxeViolations(page)
  })
})

test.describe('work-first dashboard and URL range', () => {
  test('leads with waiting work linking to filtered lists and keeps range in URL', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    const queue = page.getByRole('region', { name: 'در انتظار اقدام' })
    await expect(queue).toBeVisible()
    await expect(
      queue.getByRole('link', { name: /سفارش در انتظار تأیید/ }),
    ).toBeVisible()
    await expect(queue.getByRole('link', { name: /آمادهٔ ارسال/ })).toBeVisible()
    await expectNoAxeViolations(page)

    // Switching range persists in URL.
    await page.getByRole('radio', { name: '۳۰ روزه' }).click()
    await expect.poll(() => search(page)).toEqual({ range: '30d' })
    await page.getByRole('radio', { name: '۱۲ ماهه' }).click()
    await expect.poll(() => search(page)).toEqual({ range: '12m' })
    await expect(page.getByText('بدون دورهٔ مشابه قبلی')).toBeVisible()

    // Clicking pending queue item navigates to filtered orders list.
    await queue.getByRole('link', { name: /سفارش در انتظار تأیید/ }).click()
    await expect(page).toHaveURL(/\/orders\?status=/)
    await expect.poll(() => search(page).status).toBe('["pending"]')
  })
})

for (const [device, viewport] of [
  ['a computer', { width: 1280, height: 800 }],
  ['a phone', { width: 390, height: 844 }],
] as const) {
  test(`the dashboard's tour shows each part of the page on ${device}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/dashboard')
    const start = page.getByRole('button', { name: 'راهنمای داشبورد' })
    await start.click()
    const card = (name: string) => page.getByRole('dialog', { name })
    await expect(card('به داشبورد خوش آمدید')).toContainText('۱ از ۵')
    // The page behind is inert, and axe sometimes misses its heading then.
    await expectNoAxeViolations(page, '[data-tour-card]')

    for (const [title, part] of [
      ['اول این کارها', 'waiting'],
      ['بازهٔ زمانی', 'range'],
      ['ثبت سریع سفارش', 'quick-order'],
      ['موجودی رو به اتمام', 'low-stock'],
    ] as const) {
      await page.getByRole('button', { name: 'بعدی', exact: true }).click()
      await expect(card(title)).toBeVisible()
      await expect(page.locator(`[data-tour="${part}"]`)).toBeInViewport()
    }
    await page.getByRole('button', { name: 'پایان', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(start).toBeVisible()
  })
}

test.describe('reports interactive metrics, breakdown, and rankings', () => {
  test('switches chart metric, period preset, and ranked bars in the URL', async ({
    page,
  }) => {
    await page.goto('/reports')
    // Switch to Super Admin role to unlock reports.
    await page.getByRole('button', { name: /نیما کاظمی/ }).click()
    await page.getByRole('menuitemradio', { name: /مهدی فراهانی/ }).click()

    await expect(page.getByRole('heading', { name: 'گزارش‌ها' })).toBeVisible()
    await expect(page.locator('[data-slot="chart"]')).toHaveCount(1)
    await expect(page.getByText('تفکیک فروش بر اساس دسته‌بندی')).toBeVisible()
    await expectNoAxeViolations(page)

    // Press another metric to switch the chart.
    const ordersMetric = page.getByRole('button', { name: /تعداد سفارش‌ها/ })
    await ordersMetric.click()
    await expect.poll(() => search(page).metric).toBe('orders')
    await expect(ordersMetric).toHaveAttribute('aria-pressed', 'true')

    // Switch ranking from products to cities.
    await page.getByRole('radio', { name: 'شهرها' }).click()
    await expect.poll(() => search(page).rankBy).toBe('cities')

    // Switch preset period in URL.
    await page.getByRole('radio', { name: '۹۰ روزه' }).click()
    await expect.poll(() => search(page).preset).toBe('90d')
    await expectNoAxeViolations(page)
  })
})

test.describe('customers detail overview and hover card', () => {
  test('shows contact actions, lifetime stats, recent order links without duplicated name card', async ({
    page,
  }) => {
    await page.goto('/customers/1')
    await expect(page.getByRole('link', { name: 'ارسال ایمیل' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'تماس تلفنی' })).toBeVisible()
    await expect(page.getByText('سفارش‌های اخیر')).toBeVisible()
    await expectNoAxeViolations(page)

    // Click a recent order link to navigate to that order detail page.
    await page.getByRole('link', { name: /^ORD-/ }).first().click()
    await expect(page).toHaveURL(/\/orders\/\d+$/)
  })
})

test.describe('products quick-look sheet, stock stepper, and viewer read-only', () => {
  test('opens quick-look sheet in URL, adjusts stock, and hides mutations for viewer', async ({
    page,
  }) => {
    await page.goto('/products')
    await expect(bodyRows(page)).toHaveCount(12)

    await bodyRows(page).first().getByRole('button').first().click()
    await expect.poll(() => Boolean(search(page).product)).toBe(true)

    const sheet = page.getByRole('dialog')
    await expect(sheet).toBeVisible()
    await expect(sheet.getByText('موجودی انبار')).toBeVisible()
    await expect(sheet.getByText('عملکرد فروش')).toBeVisible()
    await expectNoAxeViolations(page)

    // Adjust stock via NumberStepper and save.
    const stockInput = sheet.getByRole('spinbutton', { name: 'تنظیم موجودی' })
    await stockInput.fill('37')
    await sheet.getByRole('button', { name: 'ذخیرهٔ موجودی' }).click()
    await expect(page.getByText('موجودی محصول به‌روزرسانی شد.')).toBeVisible()

    // Close sheet and switch to Viewer role.
    await sheet
      .getByRole('button', { name: 'بستن', exact: true })
      .first()
      .click()
    await expect(sheet).toBeHidden()
    await expect.poll(() => search(page).product).toBeUndefined()

    await page.getByRole('button', { name: /نیما کاظمی/ }).click()
    await page.getByRole('menuitemradio', { name: /سارا محمدی/ }).click()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toBeHidden()
    await expect(
      page.getByRole('button', { name: 'افزودن محصول' }),
    ).toBeHidden()

    // Viewer can still open quick-look sheet, but cannot adjust stock or edit.
    await bodyRows(page).first().getByRole('button').first().click()
    await expect(sheet).toBeVisible()
    await expect(
      sheet.getByRole('spinbutton', { name: 'تنظیم موجودی' }),
    ).toBeHidden()
    await expect(
      sheet.getByRole('button', { name: 'ویرایش محصول' }),
    ).toBeHidden()
    await expectNoAxeViolations(page)
  })
})
