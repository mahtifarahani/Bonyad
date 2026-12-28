import { expect, test } from '@playwright/test'

import { openStory } from './stories'

test('ColorPicker: drags the area and the hue, right to left', async ({
  page,
}) => {
  await openStory(page, 'bonyad-color-picker--all-states', 'light')
  const picker = page.getByRole('group', { name: 'رنگ برند' })
  const code = picker.getByRole('textbox')
  const area = (await picker
    .locator('[data-slot="color-picker-area"]')
    .boundingBox())!

  // Right to left: the full color is at the left, white at the right.
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2)
  await page.mouse.down()
  await page.mouse.move(area.x + area.width + 40, area.y - 40, { steps: 5 })
  await expect(code).toHaveValue('#ffffff')
  await page.mouse.move(area.x - 40, area.y - 40, { steps: 5 })
  await page.mouse.up()
  await expect(code).not.toHaveValue('#ffffff')

  const hue = (await picker
    .locator('[data-slot="color-picker-slider"]')
    .boundingBox())!
  await page.mouse.click(hue.x + (hue.width * 2) / 3, hue.y + hue.height / 2)
  // A third from the start: green.
  await expect(code).toHaveValue(/^#0[0-9a-f]ff0[0-9a-f]$/)
})

test('ColorPicker: a drag on the area leaves the phone drawer where it is', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openStory(page, 'bonyad-color-picker--in-popover', 'light')
  await page.locator('[aria-haspopup="dialog"]').click()
  const drawer = page.getByRole('dialog')
  const slot = drawer.locator('[data-slot="color-picker-area"]')
  await expect(slot).toBeVisible()
  await slot.click({ trial: true })
  const area = (await slot.boundingBox())!
  const before = await page.getByRole('textbox').inputValue()

  await page.mouse.move(area.x + 100, area.y + 20)
  await page.mouse.down()
  await page.mouse.move(area.x + 110, area.y + 320, { steps: 12 })
  expect((await slot.boundingBox())!.y).toBeCloseTo(area.y, 0)
  await page.mouse.up()
  await expect(page.getByRole('textbox')).not.toHaveValue(before)
  await expect(drawer).toBeVisible()
  // The chosen ready color is marked, so a picked one is too.
  await drawer.getByRole('option', { name: 'سبز' }).click()
  await expect(page.getByRole('textbox')).toHaveValue('#22c55e')
})
