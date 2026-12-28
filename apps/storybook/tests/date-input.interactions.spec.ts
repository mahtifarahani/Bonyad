import { expect, test } from '@playwright/test'

import { openStory } from './stories'

test('DateInput: Persian digits typed in a row fill a Jalali date, year first', async ({
  page,
}) => {
  await openStory(page, 'bonyad-date-input--all-states', 'light')
  const group = page.getByRole('group', { name: 'تاریخ تولد' })
  await page.getByText('تاریخ تولد').click()
  await expect(group.getByRole('spinbutton').first()).toBeFocused()

  await page.keyboard.type('۱۴۰۵۱۰۰۶')
  await expect(page.getByText('value: 2026-12-27')).toBeVisible()

  // The year stands at the left on a right-to-left page too: ۱۴۰۵/۱۰/۰۶.
  const [year, month, day] = await Promise.all(
    [0, 1, 2].map((index) =>
      group.getByRole('spinbutton').nth(index).boundingBox(),
    ),
  )
  expect(year!.x).toBeLessThan(month!.x)
  expect(month!.x).toBeLessThan(day!.x)

  // The arrow to the left goes to the part at the left.
  await group.getByRole('spinbutton').nth(2).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(group.getByRole('spinbutton').nth(1)).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByText('value: 2027-01-26')).toBeVisible()
})

test('TimeInput: a press on the box focuses it, and the time is typed', async ({
  page,
}) => {
  await openStory(page, 'bonyad-time-input--all-states', 'light')
  const group = page.getByRole('group', { name: 'ساعت شروع کار' })
  const box = (await group.boundingBox())!
  await page.mouse.click(box.x + 20, box.y + box.height / 2)
  await expect(group.locator(':focus')).toHaveCount(1)
  await group.getByRole('spinbutton').first().focus()
  await page.keyboard.type('۱۷۴۵')
  await expect(page.getByText('value: 17:45')).toBeVisible()
})
