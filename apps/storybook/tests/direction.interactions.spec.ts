import { expect, test, type Locator, type Page } from '@playwright/test'

import { openStory } from './stories'

/** A part of the page in the other direction: `rtl:` and `ltr:` must follow the nearest `dir`. */
const CASES = [
  { page: 'rtl', part: 'ltr' },
  { page: 'ltr', part: 'rtl' },
  { page: 'rtl', part: 'rtl' },
  { page: 'ltr', part: 'ltr' },
] as const

const openPart = async (
  page: Page,
  id: string,
  { page: outer, part }: (typeof CASES)[number],
) => {
  await openStory(page, id, 'light', outer)
  await page
    .locator('#storybook-root > div')
    .evaluate((root, dir) => root.setAttribute('dir', dir), part)
}

/** How far the middle of one element is from the middle of another, sideways. */
const offCentre = async (inner: Locator, outer: Locator) => {
  const [a, b] = [(await inner.boundingBox())!, (await outer.boundingBox())!]
  return Math.abs(a.x + a.width / 2 - (b.x + b.width / 2))
}

for (const direction of CASES) {
  const name = `${direction.part} in ${direction.page}`

  test(`Dialog: in the middle of the page (${name})`, async ({ page }) => {
    await openPart(page, 'ui-alert-dialog--all-states', direction)
    await page
      .locator('#storybook-root [aria-haspopup="dialog"]')
      .first()
      .click()
    const box = (await page.getByRole('alertdialog').boundingBox())!
    expect(
      Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2),
    ).toBeLessThan(10)
  })

  test(`Switch: the thumb of a switch that is on stays in the track, at its end (${name})`, async ({
    page,
  }) => {
    await openPart(page, 'ui-switch--all-states', direction)
    const on = page.locator('[data-slot="switch"][aria-checked="true"]').first()
    const track = (await on.boundingBox())!
    const thumb = (await on
      .locator('[data-slot="switch-thumb"]')
      .boundingBox())!
    expect(thumb.x).toBeGreaterThanOrEqual(track.x)
    expect(thumb.x + thumb.width).toBeLessThanOrEqual(track.x + track.width)
    expect(thumb.x + thumb.width / 2 > track.x + track.width / 2).toBe(
      direction.part === 'ltr',
    )
  })

  test(`RadioGroup: the dot is in the middle of its circle (${name})`, async ({
    page,
  }) => {
    await openPart(page, 'ui-radio-group--all-states', direction)
    const radio = page.locator('[role="radio"][aria-checked="true"]').first()
    expect(await offCentre(radio.locator('span.size-2'), radio)).toBeLessThan(1)
  })

  test(`Breadcrumb: the separators point the reading way (${name})`, async ({
    page,
  }) => {
    await openPart(page, 'ui-breadcrumb--all-states', direction)
    const arrow = page
      .locator('[data-slot="breadcrumb-separator"] > svg')
      .first()
    expect(await arrow.evaluate((svg) => getComputedStyle(svg).rotate)).toBe(
      direction.part === 'rtl' ? '180deg' : 'none',
    )
  })
}

test('PasswordInput: a left-to-right field in a right-to-left page keeps the space before its text', async ({
  page,
}) => {
  await openStory(page, 'bonyad-password-input--all-states', 'light')
  const input = page
    .locator('[data-slot="password-input"][dir="ltr"] > input')
    .first()
  const [start, end] = await input.evaluate((field) => {
    const { paddingLeft, paddingRight } = getComputedStyle(field)
    return [parseFloat(paddingLeft), parseFloat(paddingRight)]
  })
  expect(start).toBeGreaterThan(end)
})
