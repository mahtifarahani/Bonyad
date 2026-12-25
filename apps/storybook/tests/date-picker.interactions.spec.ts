import { expect, test } from '@playwright/test'

import { openStory } from './stories'

/** A birth date by keyboard: Shift+Tab from the day to the year, type it, then the month. */
for (const { story, direction, field, year, month, day, shown, iso } of [
  {
    story: 'birth-date',
    direction: 'rtl',
    field: /تاریخ تولد/,
    year: '۱۳۷۰',
    month: { label: 'مرداد', name: /ماه/ },
    day: /۱۲-ام مرداد ۱۳۷۰/,
    shown: '۱۲ مرداد ۱۳۷۰',
    iso: '1991-08-03',
  },
  {
    story: 'birth-date-left-to-right',
    direction: 'ltr',
    field: /Birth date/,
    year: '1991',
    month: { label: 'Aug', name: /Month/ },
    day: /August 3rd, 1991/,
    shown: 'Aug 3, 1991',
    iso: '1991-08-03',
  },
] as const)
  test(`DatePicker: a birth date through the dropdowns (${direction})`, async ({
    page,
    browserName,
  }) => {
    await openStory(page, `bonyad-date-picker--${story}`, 'light', direction)
    const trigger = page.getByRole('button', { name: field })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[role="grid"] :focus')).toHaveCount(1)

    await page.keyboard.press('Shift+Tab')
    const years = page.locator('select:focus')
    // The select is invisible: its wrapper shows the focus.
    await expect(years.locator('..')).not.toHaveCSS('box-shadow', 'none')
    if (browserName === 'chromium') {
      // Real key events: Playwright inserts Persian digits as text, which a select ignores.
      const keyboard = await page.context().newCDPSession(page)
      for (const key of year)
        await keyboard.send('Input.dispatchKeyEvent', {
          type: 'keyDown',
          key,
          text: key,
        })
    } else {
      // Only Chromium can send them; the other browsers pick the year from the list.
      await years.selectOption({ label: year })
    }
    await expect(years.locator('option:checked')).toHaveText(year)

    const months = page.getByRole('combobox', { name: month.name })
    await months.selectOption({ label: month.label })
    const target = page.getByRole('button', { name: day })
    await target.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('grid')).toHaveCount(0)
    await expect(trigger).toContainText(shown)
    await expect(page.getByText(`value: ${iso}`)).toBeVisible()

    // It opens again on the chosen month.
    await page.keyboard.press('Enter')
    await expect(months.locator('option:checked')).toHaveText(month.label)
  })
