import { expect, type Locator, test } from '@playwright/test'

// Every page form looks the same (docs/ravand-guidelines.md, Forms).
for (const path of [
  '/orders/new',
  '/discounts/new',
  '/returns/new',
  '/settings',
  '/settings/notifications',
  '/settings/security',
])
  test(`${path}: the form is in a card and its buttons are the card's footer`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 700 })
    await page.goto(path)
    const actions = page.locator('[data-slot=form-actions]')
    await expect(actions).toBeVisible()
    // In view without scrolling, however long the form is.
    await expect(actions).toBeInViewport({ ratio: 0.99 })
    const gaps = await actions.evaluate((bar) => {
      const card = bar.closest('[data-slot=card]')!.getBoundingClientRect()
      const box = bar.getBoundingClientRect()
      const button = bar.lastElementChild!.getBoundingClientRect()
      const field = bar
        .closest('form')!
        .querySelector('[data-slot=field]')!
        .getBoundingClientRect()
      return {
        left: Math.abs(box.left - card.left),
        right: Math.abs(box.right - card.right),
        // Persian: the row ends on the left, where the fields end.
        button: Math.round(button.left - card.left),
        inside: field.right < card.right && field.left > card.left,
      }
    })
    expect(gaps.left).toBeLessThan(1.5)
    expect(gaps.right).toBeLessThan(1.5)
    expect(gaps.button).toBe(24)
    expect(gaps.inside).toBe(true)
  })

test('an error under one field of a row moves no other', async ({ page }) => {
  await page.goto('/orders/new')
  await page.getByRole('button', { name: 'ذخیره' }).click()
  await expect(page.getByText('محصول را انتخاب کنید')).toBeVisible()
  // The middle of each control: their inner inputs differ in height.
  const middle = async (control: Locator) => {
    const box = (await control.boundingBox())!
    return box.y + box.height / 2
  }
  const row = page.locator('[data-slot=field-row]').first()
  const qty = await middle(row.locator('input').first())
  const remove = await middle(row.getByRole('button', { name: 'حذف' }))
  const product = await middle(
    page.getByRole('combobox', { name: 'محصول' }).first(),
  )
  expect(Math.abs(remove - qty)).toBeLessThan(1.5)
  expect(Math.abs(product - qty)).toBeLessThan(1.5)
})

test('a slider is held by its thumb, pressed near its track, and glides between steps', async ({
  page,
}) => {
  await page.goto('/settings')
  const control = page.locator('[data-slot=slider-control]').first()
  const thumb = control.locator('[data-slot=slider-thumb]')
  await control.scrollIntoViewIfNeeded()
  const cursorAt = (left: number, top: number) =>
    page.evaluate(
      ([a, b]) => getComputedStyle(document.elementFromPoint(a, b)!).cursor,
      [left, top],
    )
  const box = (await control.boundingBox())!
  const at = (await thumb.boundingBox())!
  const middle = at.y + at.height / 2
  expect(await cursorAt(at.x + at.width / 2, middle)).toBe('grab')
  // Beside the thin track, not on it.
  const x = box.x + box.width / 2
  expect(await cursorAt(x, middle - 8)).toBe('pointer')
  const input = thumb.locator('input')
  const before = await input.inputValue()
  await page.mouse.move(x, middle - 8)
  await page.mouse.down()
  await expect(input).not.toHaveValue(before)
  // The pointer may leave the slider during a drag.
  await page.mouse.move(x + 60, middle - 80)
  expect(await cursorAt(x + 60, middle - 80)).toBe('grabbing')
  await page.mouse.up()
  expect(await cursorAt(x + 60, middle - 80)).not.toBe('grabbing')
  expect(
    await thumb.evaluate((el) => getComputedStyle(el).transitionProperty),
  ).toContain('translate')
})
