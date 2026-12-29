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
  const button = footer.getByRole('button').first()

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

test('Card: CardAction takes only its own width beside the title, and stacks below it in a narrow card', async ({
  page,
}) => {
  await openStory(page, 'ui-card--all-states', 'light')
  const header = page
    .locator('[data-slot="card-header"]')
    .filter({ has: page.locator('[data-slot="card-action"]') })
    .first()
  const measure = (width: number) =>
    header.evaluate((el, px) => {
      const card = el.closest<HTMLElement>('[data-slot="card"]')!
      card.style.width = card.style.minWidth = card.style.maxWidth = `${px}px`
      const box = (slot: string) =>
        el.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect()
      const { paddingLeft, paddingRight } = getComputedStyle(el)
      const title = box('card-title')
      const action = box('card-action')
      return {
        // What the row leaves empty: only the 4px gap.
        spare:
          el.clientWidth -
          parseFloat(paddingLeft) -
          parseFloat(paddingRight) -
          title.width -
          action.width,
        sameRow: action.top < title.bottom,
      }
    }, width)

  const wide = await measure(560)
  expect(wide.sameRow).toBe(true)
  expect(wide.spare).toBeLessThan(5)
  expect((await measure(300)).sameRow).toBe(false)
})

for (const overlay of [
  {
    name: 'Sheet',
    trigger: 'باز کردن شیت',
    action: 'حذف آیتم (شیت)',
    popup: '[data-slot="dialog-content"][data-side]',
  },
  {
    name: 'non-modal Sheet',
    trigger: 'شیت غیرمودال',
    action: 'حذف آیتم (غیرمودال)',
    popup: '[data-slot="dialog-content"][data-side]',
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
    popup: '[data-slot="drawer-content"]',
  },
  {
    name: 'Popover',
    trigger: 'باز کردن پاپ‌اور',
    action: 'حذف آیتم (پاپ‌اور)',
    popup: '[data-slot="popover-content"]',
  },
  {
    name: 'Menu',
    trigger: 'باز کردن منو',
    action: 'حذف آیتم (منو)',
    popup: '[role="menu"]',
  },
  // Opening it shows the toast.
  { name: 'Select', trigger: 'شهر', action: null, popup: '[role="listbox"]' },
]) {
  test(`Sonner over ${overlay.name}: clicking toast body or action keeps overlay open even with isolated root, outside click closes it`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-sonner--over-overlays', 'light')
    // An app may give its root a stacking context of its own.
    await page.evaluate(() => {
      document.getElementById('storybook-root')!.style.isolation = 'isolate'
    })

    await page
      .getByRole(overlay.action ? 'button' : 'combobox', {
        name: overlay.trigger,
      })
      .click()
    const popup = page.locator(overlay.popup)
    await expect(popup).toBeVisible()

    if (overlay.action)
      await popup.getByText(overlay.action, { exact: true }).click()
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

test('Stepper: a phone shows every number and the whole title of the current step', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openStory(page, 'bonyad-stepper--horizontal', 'light')

  const steps = page.locator('[data-slot="stepper-item"]')
  const count = await steps.count()
  for (let index = 0; index < count; index++)
    await expect(
      steps.nth(index).locator('[data-slot="stepper-indicator"]'),
    ).toBeInViewport({ ratio: 1 })

  const seen = await page
    .locator('[data-slot="stepper-title"]')
    .evaluateAll((titles) =>
      titles
        .filter((title) => title.getBoundingClientRect().width > 1)
        .map((title) => title.scrollWidth <= title.clientWidth),
    )
  expect(seen).toEqual([true])
})
