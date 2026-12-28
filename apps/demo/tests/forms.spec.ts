import { expect, type Locator, test } from '@playwright/test'

// Every page form looks the same (docs/ravand-guidelines.md, Forms).
for (const path of [
  '/orders/new',
  '/discounts/new',
  '/returns/new',
  '/settings',
])
  test(`${path}: the form is in a card and its buttons are the card's footer`, async ({
    page,
  }) => {
    await page.goto(path)
    const actions = page.locator('[data-slot=form-actions]')
    await expect(actions).toBeVisible()
    await actions.scrollIntoViewIfNeeded()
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
