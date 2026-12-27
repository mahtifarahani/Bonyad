import { expect, test } from '@playwright/test'

import { expectNoAxeViolations, mod } from './helpers'

test('the demo guide opens a page and links to its code', async ({ page }) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'راهنمای دمو' }).click()
  const guide = page.getByRole('dialog', { name: 'راهنمای دمو' })
  await expect(guide).toBeVisible()
  await expectNoAxeViolations(page)
  await expect(
    guide.getByRole('link', { name: /^دیدن کد/ }).first(),
  ).toHaveAttribute(
    'href',
    /github\.com\/.+\/apps\/demo\/src\/modules\/Orders$/,
  )
  await guide
    .getByRole('link', { name: 'فهرستی که در نشانی می‌ماند', exact: true })
    .click()
  await expect(page).toHaveURL(/\/orders$/)
  await expect(guide).toBeHidden()
})

test('on a phone the account menu switches the language and the theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  const account = page.getByRole('button', { name: /نیما کاظمی/ })
  await account.click()
  await page.getByRole('menuitemradio', { name: 'تیره' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('menuitem', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')

  // The saved choice is there before the app starts.
  await page.reload({ waitUntil: 'commit' })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('on a phone the account menu opens the notifications and the guide', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  const account = page.getByRole('button', { name: /نیما کاظمی/ })
  await account.click()
  await page.getByRole('menuitem', { name: /اعلان‌ها/ }).click()
  await expect(page.getByRole('dialog', { name: 'اعلان‌ها' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await account.click()
  await page.getByRole('menuitem', { name: 'راهنمای دمو' }).click()
  await expect(page.getByRole('dialog', { name: 'راهنمای دمو' })).toBeVisible()
})

test.describe('a first visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('opens in English, left to right, and passes axe', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Dashboard',
    )
    await expectNoAxeViolations(page)
  })
})

test('on a phone a drawer has a centred title and no close button, except the account menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/orders')
  const account = page.getByRole('button', { name: /نیما کاظمی/ })
  const openers = {
    account: () => account.click(),
    guide: async () => {
      await account.click()
      await page.getByRole('menuitem', { name: 'راهنمای دمو' }).click()
    },
    filters: () => page.getByRole('button', { name: /^فیلترها/ }).click(),
    menu: () => page.getByRole('button', { name: 'بیشتر' }).click(),
  }
  await openers.account()
  const close = page.locator('.overlay-close')
  await expect(close).toHaveCSS('width', '40px')
  await expect(close).toHaveCSS('height', '40px')
  await close.click()
  await expect(close).toHaveCount(0)

  for (const name of ['guide', 'filters', 'menu'] as const) {
    await openers[name]()
    const drawer = page.getByRole('dialog')
    await expect(drawer.locator('[data-slot$="-header"]').first()).toHaveCSS(
      'text-align',
      'center',
    )
    // Kept for screen readers, out of sight.
    for (const button of await drawer.locator('.overlay-close').all())
      expect((await button.boundingBox())!.width).toBeLessThanOrEqual(1)
    await page.mouse.click(20, 20)
    // Gone from the page, not only from the accessibility tree: UI SDK takes a press on the scrim
    // while it fades.
    await expect(page.locator('[role="dialog"]')).toHaveCount(0)
  }
})

test('on a phone a long form’s buttons take the place of the bottom navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/discounts')
  const nav = page.locator('[data-slot="bottom-navigation"]')
  await expect(nav).toBeVisible()

  await page.goto('/discounts/new')
  const bar = page.locator('[data-slot="form-actions"]')
  await expect(bar).toBeVisible()
  await expect(nav).toBeHidden()
  const box = await bar.boundingBox()
  expect(box).toMatchObject({ x: 0, width: 390 })
  expect(box!.y + box!.height).toBe(844)
  await expectNoAxeViolations(page)
})

test('the header fits on every width', async ({ page }) => {
  await page.goto('/dashboard')
  const account = page.getByRole('button', { name: /نیما کاظمی/ })
  for (const width of [360, 640, 768, 1024, 1100, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(account).toBeInViewport({ ratio: 0.99 })
  }
})

test('on a phone the sidebar drawer closes when a menu link is followed', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('داشبورد')

  const shortcut = `${await mod(page)}+b`
  const drawer = page.getByRole('dialog', { name: 'منوی کناری' })

  // Tapping a different menu link navigates and closes the drawer.
  await page.keyboard.press(shortcut)
  await expect(drawer).toBeVisible()
  await drawer.getByRole('link', { name: 'سفارش‌ها', exact: true }).click()
  await expect(page).toHaveURL(/\/orders$/)
  await expect(drawer).toHaveCount(0)

  // Tapping the link for the page already open also closes the drawer.
  await page.keyboard.press(shortcut)
  await expect(drawer).toBeVisible()
  await drawer.getByRole('link', { name: 'سفارش‌ها', exact: true }).click()
  await expect(page).toHaveURL(/\/orders$/)
  await expect(drawer).toHaveCount(0)

  // Following a link with the keyboard navigates, closes the drawer, and leaves focus sensible.
  await page.keyboard.press(shortcut)
  await expect(drawer).toBeVisible()
  const customers = drawer.getByRole('link', { name: 'مشتریان', exact: true })
  await customers.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/customers$/)
  await expect(drawer).toHaveCount(0)
  const focusOk = await page.evaluate(() => {
    const active = document.activeElement
    return Boolean(active?.isConnected && !active.closest('[role="dialog"]'))
  })
  expect(focusOk).toBe(true)

  // A modified click (new tab) keeps the drawer open on the current page.
  await page.keyboard.press(shortcut)
  await expect(drawer).toBeVisible()
  const [newTab] = await Promise.all([
    page.context().waitForEvent('page'),
    drawer
      .getByRole('link', { name: 'سفارش‌ها', exact: true })
      .click({ modifiers: ['ControlOrMeta'] }),
  ])
  await newTab.close()
  await expect(drawer).toBeVisible()
  await expect(page).toHaveURL(/\/customers$/)
})

test('says why when the browser refuses the mock API', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.serviceWorker.register = () =>
      Promise.reject(new DOMException('Not allowed', 'SecurityError'))
  })
  await page.goto('/dashboard')
  await expect(page.getByText('دمو در این مرورگر باز نمی‌شود')).toBeVisible()
  await expectNoAxeViolations(page)
})
