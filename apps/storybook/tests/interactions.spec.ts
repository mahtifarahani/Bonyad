import { expect, test } from '@playwright/test'

import { openStory } from './stories'

/**
 * Keyboard behaviour that only a real browser shows (jsdom can't run
 * DayPicker's focus handling or caret positions).
 */
test('DatePicker: opens on the selected day; ArrowLeft is the next day in RTL', async ({
  page,
}) => {
  await openStory(page, 'bonyad-date-picker--with-value', 'light')
  const trigger = page.getByRole('button', { name: /تاریخ تحویل/ })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('grid', { name: 'آذر ۱۴۰۵' })).toBeVisible()
  await expect(page.locator(':focus')).toHaveAttribute(
    'aria-label',
    /۱۰-ام آذر ۱۴۰۵/,
  )

  await page.keyboard.press('ArrowLeft')
  await expect(page.locator(':focus')).toHaveAttribute(
    'aria-label',
    /۱۱-ام آذر ۱۴۰۵/,
  )
  await page.keyboard.press('ArrowDown')
  await expect(page.locator(':focus')).toHaveAttribute(
    'aria-label',
    /۱۸-ام آذر ۱۴۰۵/,
  )
  await page.keyboard.press('Enter')

  await expect(page.getByRole('grid')).toHaveCount(0)
  await expect(trigger).toContainText('۱۸ آذر ۱۴۰۵')
  await expect(page.getByText('value: 2026-12-09')).toBeVisible()
  await expect(trigger).toBeFocused()
})

test('MoneyInput: typing in the middle keeps the caret after the typed digit', async ({
  page,
}) => {
  await openStory(page, 'bonyad-number-input--money', 'light')
  const input = page.getByRole('spinbutton', { name: 'مبلغ سفارش' })
  await expect(input).toHaveValue('۱٬۲۵۰٬۰۰۰')
  // Put the caret after "۱٬۲" and type a Persian 5.
  await input.click()
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(3, 3))
  await page.keyboard.type('۵')
  await expect(input).toHaveValue('۱۲٬۵۵۰٬۰۰۰')
  expect(
    await input.evaluate((el: HTMLInputElement) => el.selectionStart),
  ).toBe(4)
  await expect(page.getByText('مقدار: 12550000')).toBeVisible()
})

test('NumberInput: arrow keys step within min and max; a typed value is clamped on blur', async ({
  page,
}) => {
  await openStory(page, 'bonyad-number-input--range-and-locale', 'light')
  const input = page.getByRole('spinbutton', { name: 'تعداد صندلی' })
  await expect(input).toHaveAttribute('aria-valuemax', '10')
  await input.click()
  await page.keyboard.press('ArrowUp')
  await expect(input).toHaveValue('۴')
  await page.keyboard.press('Shift+ArrowUp')
  await expect(input).toHaveValue('۱۰')
  await page.keyboard.press('Control+a')
  await page.keyboard.type('۹۹')
  await page.keyboard.press('Tab')
  await expect(input).toHaveValue('۱۰')
  await expect(page.getByText('مقدار: 10')).toBeVisible()
})

test('BottomNavigation: glides its sliding indicator to the newly selected tab in RTL', async ({
  page,
}) => {
  await openStory(page, 'bonyad-bottom-navigation--floating', 'light')
  const indicator = page.locator('[data-slot="bottom-navigation-indicator"]')
  await expect(indicator).toBeVisible()
  const beforeX = await indicator.evaluate((el) =>
    getComputedStyle(el).getPropertyValue('--nav-indicator-x').trim(),
  )

  const customers = page.getByRole('button', { name: 'مشتری‌ها' })
  await customers.click()
  await expect(customers).toHaveAttribute('aria-current', 'page')
  const afterX = await indicator.evaluate((el) =>
    getComputedStyle(el).getPropertyValue('--nav-indicator-x').trim(),
  )
  expect(afterX).not.toBe(beforeX)
})

test('BottomNavigation: the indicator ignores a transform on its surface', async ({
  page,
}) => {
  await openStory(page, 'bonyad-bottom-navigation--floating', 'light')
  const indicator = page.locator('[data-slot="bottom-navigation-indicator"]')
  await expect(indicator).toBeVisible()

  // A `mobileOnly` bar is measured while its entry animation still scales it
  // down; hold that state and measure again.
  const widths = await indicator.evaluate((el: HTMLElement) => {
    const list = el.parentElement!
    const surface = list.parentElement!
    surface.style.transition = 'none'
    surface.style.transform = 'scale(0.9)'
    el.style.removeProperty('--nav-indicator-w')
    window.dispatchEvent(new Event('resize'))
    const active = list.querySelector<HTMLElement>('[aria-current="page"]')!
    return {
      indicator: el.style.getPropertyValue('--nav-indicator-w'),
      active: `${active.offsetWidth}px`,
    }
  })
  expect(widths.indicator).toBe(widths.active)
})

test('Typography: the type scale follows lang, also in an English island', async ({
  page,
}) => {
  await openStory(page, 'bonyad-date-picker--with-value', 'light')
  const styles = await page.evaluate(() => {
    const read = (lang: string) => {
      const box = document.createElement('div')
      box.lang = lang
      // Classes the package already uses, so Tailwind has generated them.
      box.innerHTML =
        '<p class="text-xs">x</p><p class="text-sm">x</p><p class="text-sm leading-snug">x</p><p class="text-lg tracking-tight">x</p>'
      document.body.append(box)
      // WebKit computes 20.000002px.
      const px = (value: string) =>
        `${Math.round(Number.parseFloat(value) * 100) / 100}px`
      const [xs, sm, snug, tight] = [...box.children].map((el) =>
        getComputedStyle(el),
      )
      return {
        xs: `${xs.fontSize}/${px(xs.lineHeight)}`,
        sm: `${sm.fontSize}/${px(sm.lineHeight)}`,
        snug: px(snug.lineHeight),
        tight: Number.parseFloat(tight.letterSpacing) || 0,
      }
    }
    return { fa: read('fa'), en: read('en') }
  })
  expect(styles.fa).toEqual({
    xs: '13px/20px',
    sm: '14px/22px',
    snug: '21px',
    tight: 0,
  })
  expect(styles.en).toEqual({
    xs: '12px/16px',
    sm: '14px/20px',
    snug: '19.25px',
    tight: -0.45,
  })
})

test('Combobox: typing in an opened field replaces the chosen label', async ({
  page,
}) => {
  await openStory(page, 'bonyad-combobox--in-a-form', 'light')
  const origin = page.getByRole('combobox', { name: 'مبدأ' })
  await expect(origin).toHaveValue('شیراز')
  await origin.click()
  await expect(page.getByRole('option')).toHaveCount(3)
  await page.keyboard.type('اصف')
  await expect(origin).toHaveValue('اصف')
  await expect(page.getByRole('option')).toHaveText(['اصفهان'])

  // The same after a choice, when the arrow button opens the list again.
  const city = page.getByRole('combobox', { name: 'شهر' })
  await page.keyboard.press('Escape')
  await city.click()
  await page.getByRole('option', { name: 'تهران' }).click()
  await expect(city).toHaveValue('تهران')
  await page.getByRole('button', { name: 'نمایش گزینه‌ها' }).first().click()
  await expect(page.getByRole('option')).toHaveCount(3)
  await page.keyboard.type('شی')
  await expect(city).toHaveValue('شی')
  await expect(page.getByRole('option')).toHaveText(['شیراز'])
})
