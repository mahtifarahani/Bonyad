import { expect, type Locator, test } from '@playwright/test'

import { directions, openStory } from './stories'

/** Tree, Listbox and Waterfall: what needs a real layout, so jsdom can't show it. */
const background = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor)

for (const direction of directions) {
  test(`Tree (${direction}): the selected row looks selected`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-tree--categories', 'light', direction)
    const label = (name: string) =>
      page.getByRole('treeitem', { name }).locator('[data-slot="tree-label"]')
    expect(await background(label('لیوان و ماگ'))).not.toBe(
      await background(label('روشنایی')),
    )
  })

  test(`Tree (${direction}): the arrow to the inline end opens a branch`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-tree--categories', 'light', direction)
    const digital = page.getByRole('treeitem', { name: 'کالای دیجیتال' })
    await digital.focus()
    await page.keyboard.press(direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight')
    await expect(digital).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('treeitem', { name: 'هدفون' })).toBeVisible()
  })

  test(`Tree (${direction}): a press at the far end of a row checks it`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-tree--permissions', 'light', direction)
    const row = page.getByRole('treeitem', { name: 'گزارش‌های مالی' })
    const { width, height } = (await row.boundingBox())!
    await row.click({
      position: { x: direction === 'rtl' ? 6 : width - 6, y: height / 2 },
    })
    await expect(row).toHaveAttribute('aria-checked', 'true')
  })

  test(`Listbox (${direction}): a long list opens at its selected option`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-listbox--long-list', 'light', direction)
    await expect(page.getByRole('option', { name: 'مشهد' })).toBeInViewport({
      ratio: 0.9,
    })
  })

  test(`Waterfall (${direction}): time starts by the names`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-waterfall--request-trace', 'light', direction)
    const row = page.getByRole('row', { name: 'auth.verify' })
    const name = (await row.getByRole('rowheader').boundingBox())!
    const bar = row.locator('[data-slot="waterfall-bar"]')
    const track = (await bar.boundingBox())!
    expect(track.x > name.x).toBe(direction === 'ltr')
    // The bar is a pseudo-element: 12 of 920 ms from the start of its track.
    const { left, right } = await bar.evaluate((element) => {
      const style = getComputedStyle(element, '::before')
      return { left: parseFloat(style.left), right: parseFloat(style.right) }
    })
    expect(direction === 'rtl' ? right : left).toBeLessThan(track.width * 0.05)
  })

  test(`Waterfall (${direction}): the axis labels don't touch on a phone`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-waterfall--flat-requests', 'light', direction)
    const ticks = page.locator('[data-slot="waterfall-tick"]')
    await expect(ticks).toHaveCount(3)
    const shown = await ticks.evaluateAll((elements) =>
      elements.flatMap((element) => {
        const clip = element.firstElementChild!.getBoundingClientRect()
        const text =
          element.firstElementChild!.lastElementChild!.getBoundingClientRect()
        return text.top < clip.bottom - 1
          ? [{ left: text.left, right: text.right }]
          : []
      }),
    )
    expect(shown.length).toBeGreaterThan(0)
    const sorted = shown.sort((a, b) => a.left - b.left)
    for (let i = 1; i < sorted.length; i++)
      expect(sorted[i].left).toBeGreaterThanOrEqual(sorted[i - 1].right - 0.5)
  })
}
