import { expect, type Page, test } from '@playwright/test'

import { directions, openStory } from './stories'

/** Tour: where the light and the card are, which needs a real layout. */
const START = 'button:has-text("راهنمای صفحه")'

/** The lit element, the light and the card, once they stopped moving. */
async function places(page: Page, target: string) {
  const read = () =>
    page.evaluate((selector) => {
      const box = (query: string) => {
        const { left, top, right, bottom } = document
          .querySelector(query)!
          .getBoundingClientRect()
        return [left, top, right, bottom].map(Math.round) as [
          number,
          number,
          number,
          number,
        ]
      }
      return {
        target: box(selector),
        light: box('[data-slot="tour-spotlight"]'),
        card: box('[data-tour-card]'),
        window: [innerWidth, innerHeight] as const,
        // A drawer waits below the window with its animation paused before it slides in. On a busy
        // machine that takes longer than the pause between two readings.
        moving: document
          .querySelector('[data-tour-card]')!
          .getAnimations()
          .some(({ timeline }) => timeline === document.timeline),
      }
    }, target)
  let last = await read()
  await expect
    .poll(async () => {
      const before = JSON.stringify(last)
      await page.waitForTimeout(100)
      last = await read()
      return !last.moving && JSON.stringify(last) === before
    })
    .toBe(true)
  return last
}

type Places = Awaited<ReturnType<typeof places>>

function expectLit({ target, light }: Places) {
  for (const [side, value] of light.entries())
    expect(Math.abs(value - target[side]!)).toBeLessThanOrEqual(7)
}

function expectInWindow({ card, window }: Places) {
  expect(Math.min(card[0], card[1])).toBeGreaterThanOrEqual(0)
  expect(card[2]).toBeLessThanOrEqual(window[0])
  expect(card[3]).toBeLessThanOrEqual(window[1])
}

function expectApart({ card, target }: Places) {
  const apart =
    card[0] >= target[2] ||
    card[2] <= target[0] ||
    card[1] >= target[3] ||
    card[3] <= target[1]
  expect(apart).toBe(true)
}

for (const [device, viewport] of [
  ['computer', { width: 1024, height: 768 }],
  ['phone', { width: 390, height: 844 }],
] as const) {
  for (const direction of directions) {
    test(`Tour (${device}, ${direction}): lights up each element and leaves it free`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await openStory(page, 'bonyad-tour--page-tour', 'light', direction)
      await page.locator(START).click()
      const card = page.locator('[data-tour-card]')
      const next = card.getByRole('button').last()
      await expect(card).toBeVisible()
      await expect(next).toBeFocused()

      for (const name of ['search', 'new-order', 'sales']) {
        await next.press('Enter')
        const now = await places(page, `[data-tour="${name}"]`)
        expectLit(now)
        expectInWindow(now)
        expectApart(now)
        await expect(next).toBeFocused()
      }
      await next.press('Enter')
      await expect(card).toBeHidden()
      await expect(page.locator('[data-slot="tour-spotlight"]')).toHaveCount(0)
    })
  }

  test(`Tour (${device}): an element taller than the window, and one at its bottom`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await openStory(page, 'bonyad-tour--edges', 'light')
    await page.locator(START).click()
    const table = await places(page, '[data-tour="table"]')
    expectLit(table)
    expectInWindow(table)
    await page.locator('[data-tour-card]').getByRole('button').last().click()
    const menu = await places(page, '[data-tour="menu"]')
    expectLit(menu)
    expectInWindow(menu)
    expectApart(menu)
  })
}

test('Tour: a press on the dimmed page does nothing on a computer, and Escape ends it', async ({
  page,
}) => {
  await openStory(page, 'bonyad-tour--page-tour', 'light')
  await page.locator(START).click()
  const card = page.locator('[data-tour-card]')
  await expect(card).toBeVisible()
  await page.mouse.click(20, 740)
  await page.waitForTimeout(300)
  await expect(card).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card).toBeHidden()
})

test.describe('with a finger', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('Tour: a drawer stands above an element at the bottom, and closes with a tap beside it', async ({
    page,
  }) => {
    await openStory(page, 'bonyad-tour--edges', 'light')
    await page.locator(START).tap()
    const card = page.locator('[data-tour-card]')
    await places(page, '[data-tour="table"]')
    await card.getByRole('button').last().tap()
    const menu = await places(page, '[data-tour="menu"]')
    expectInWindow(menu)
    expectApart(menu)
    await page.touchscreen.tap(195, 12)
    await expect(card).toBeHidden()
  })
})
