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
