import { expect, test } from '@playwright/test'

import { openStory } from './stories'

test('Card: bordered CardFooter sits flush on default Card and is not clipped with p-0 / py-0', async ({
  page,
}) => {
  await openStory(page, 'ui-card--all-states', 'light')

  const card = page
    .locator('[data-slot="card"]')
    .filter({ has: page.locator('[data-slot="card-footer"].border-t') })
    .first()
  const footer = card.locator('[data-slot="card-footer"]')
  const button = footer.getByRole('button')

  await expect(footer).toBeVisible()
  await expect(button).toBeVisible()

  // Default Card: bordered footer reaches the card bottom edge flush (no gap, no clip).
  const normalCardBox = await card.boundingBox()
  const normalFooterBox = await footer.boundingBox()
  const normalButtonBox = await button.boundingBox()
  expect(normalCardBox).not.toBeNull()
  expect(normalFooterBox).not.toBeNull()
  expect(normalButtonBox).not.toBeNull()
  expect(
    Math.abs(
      normalCardBox!.y +
        normalCardBox!.height -
        (normalFooterBox!.y + normalFooterBox!.height),
    ),
  ).toBeLessThanOrEqual(2)
  expect(normalButtonBox!.y + normalButtonBox!.height).toBeLessThanOrEqual(
    normalCardBox!.y + normalCardBox!.height,
  )

  // With p-0 / py-0 and overflow-hidden, the footer and its CTA must remain completely unclipped.
  await card.evaluate((el) => el.classList.add('p-0', 'overflow-hidden'))
  const zeroPadCardBox = await card.boundingBox()
  const zeroPadFooterBox = await footer.boundingBox()
  const zeroPadButtonBox = await button.boundingBox()
  expect(zeroPadFooterBox!.height).toBeCloseTo(normalFooterBox!.height, 0)
  expect(zeroPadFooterBox!.y + zeroPadFooterBox!.height).toBeLessThanOrEqual(
    zeroPadCardBox!.y + zeroPadCardBox!.height + 1,
  )
  expect(zeroPadButtonBox!.y + zeroPadButtonBox!.height).toBeLessThanOrEqual(
    zeroPadCardBox!.y + zeroPadCardBox!.height + 1,
  )
})

for (const overlay of [
  {
    name: 'Sheet',
    trigger: 'باز کردن شیت',
    action: 'حذف آیتم (شیت)',
    popup: '[data-slot="sheet-content"]',
  },
  {
    name: 'non-modal Sheet',
    trigger: 'شیت غیرمودال',
    action: 'حذف آیتم (غیرمودال)',
    popup: '[data-slot="sheet-content"]',
  },
  {
    name: 'Dialog',
    trigger: 'باز کردن دیالوگ',
    action: 'حذف آیتم (دیالوگ)',
    popup: '[data-slot="dialog-content"]',
  },
  {
    name: 'Drawer',
    trigger: 'باز کردن کشو',
    action: 'حذف آیتم (کشو)',
    popup: '[data-slot="drawer-popup"]',
  },
]) {
  test(`Sonner over ${overlay.name}: clicking toast body or action keeps overlay open even with isolated root, outside click closes it`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-sonner--over-overlays', 'light')
    // Simulate Base UI's recommended `#root { isolation: isolate }` stacking context.
    await page.evaluate(() => {
      document.getElementById('storybook-root')!.style.isolation = 'isolate'
    })

    await page.getByRole('button', { name: overlay.trigger }).click()
    const popup = page.locator(overlay.popup)
    await expect(popup).toBeVisible()

    await page.getByRole('button', { name: overlay.action }).click()
    const toastEl = page.locator('[data-sonner-toast]').first()
    const undo = page.getByRole('button', { name: 'بازگردانی' })
    await expect(undo).toBeVisible()

    // Clicking the toast body must not dismiss the overlay.
    const toastBox = await toastEl.boundingBox()
    await page.mouse.click(toastBox!.x + 12, toastBox!.y + 12)
    await expect(popup).toBeVisible()

    // Clicking the toast action must run the action and keep the overlay open.
    const undoBox = await undo.boundingBox()
    await page.mouse.click(
      undoBox!.x + undoBox!.width / 2,
      undoBox!.y + undoBox!.height / 2,
    )
    await expect(popup).toBeVisible()
    await expect(page.getByTestId('undo-count')).toContainText('بازگردانی: 1')

    // A normal outside click (top-right corner of viewport, away from popup & toast) still closes it.
    await page.mouse.click(980, 20)
    await expect(popup).toBeHidden()
  })
}
