import { expect, type Locator, test } from '@playwright/test'

import { openStory } from './stories'

/** A row of tabs wider than a phone: it scrolls, or wraps when asked to. */
for (const direction of ['rtl', 'ltr'] as const) {
  const rect = async (locator: Locator) => {
    const b = (await locator.boundingBox())!
    return {
      left: b.x,
      right: b.x + b.width,
      top: b.y,
      bottom: b.y + b.height,
      width: b.width,
      height: b.height,
    }
  }

  test(`Tabs (${direction}): overflows sideways at 390px, keeps first tab reachable, scrolls active tab into view`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-tabs--scroll-default', 'light', direction)

    const list = page.locator('[data-slot="tabs-list"]')
    const firstTab = page.getByRole('tab', { name: 'همه' })
    const lastTab = page.getByRole('tab', { name: 'دسر' })

    const listBox = await rect(list)
    expect(listBox.left).toBeGreaterThanOrEqual(0)
    expect(listBox.right).toBeLessThanOrEqual(390)

    const metrics = await list.evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      scrollbarWidth: getComputedStyle(el).scrollbarWidth,
    }))
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
    expect(metrics.scrollbarWidth).toBe('none')

    // First tab is reachable without clipping at the start edge.
    const firstBox = await rect(firstTab)
    expect(firstBox.left).toBeGreaterThanOrEqual(listBox.left - 0.5)
    expect(firstBox.right).toBeLessThanOrEqual(listBox.right + 0.5)

    // Navigating to the last tab via keyboard activates it and scrolls it into view.
    await firstTab.focus()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await expect(lastTab).toHaveAttribute('data-active', '')

    await expect
      .poll(async () => {
        const box = await rect(lastTab)
        return box.left >= listBox.left - 1 && box.right <= listBox.right + 1
      })
      .toBe(true)

    // Navigating back to the first tab brings it back into view.
    await page.keyboard.press('Home')
    await page.keyboard.press('Enter')
    await expect(firstTab).toHaveAttribute('data-active', '')

    await expect
      .poll(async () => {
        const box = await rect(firstTab)
        return box.left >= listBox.left - 1 && box.right <= listBox.right + 1
      })
      .toBe(true)
  })

  test(`Tabs (${direction}): scrolls initially active offscreen tab into view on load`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-tabs--scroll-initial-end', 'light', direction)

    const list = page.locator('[data-slot="tabs-list"]')
    const lastTab = page.getByRole('tab', { name: 'دسر' })
    await expect(lastTab).toHaveAttribute('data-active', '')

    const listBox = await rect(list)
    await expect
      .poll(async () => {
        const box = await rect(lastTab)
        return box.left >= listBox.left - 1 && box.right <= listBox.right + 1
      })
      .toBe(true)
  })

  test(`Tabs (${direction}): line variant underline is not cut off when scrolling at 390px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-tabs--scroll-line', 'light', direction)

    const list = page.locator('[data-slot="tabs-list"]')
    const indicator = page.locator('[data-slot="tabs-indicator"]')
    await expect(indicator).toBeVisible()

    const listBox = await rect(list)
    const indBox = await rect(indicator)
    expect(listBox.right).toBeLessThanOrEqual(390)
    expect(indBox.height).toBeGreaterThanOrEqual(1.5)
    expect(indBox.bottom).toBeLessThanOrEqual(listBox.bottom + 0.5)
  })

  test(`Tabs (${direction}): wraps cleanly with h-auto flex-wrap and sensible trigger height`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-tabs--wrapped', 'light', direction)

    const lists = page.locator('[data-slot="tabs-list"]')
    await expect(lists).toHaveCount(2)

    for (let i = 0; i < 2; i++) {
      const list = lists.nth(i)
      const listBox = await rect(list)
      expect(listBox.height).toBeGreaterThan(60)

      const triggers = list.locator('[data-slot="tabs-trigger"]')
      const count = await triggers.count()
      for (let j = 0; j < count; j++) {
        const box = await rect(triggers.nth(j))
        expect(box.height).toBeGreaterThanOrEqual(30)
        expect(box.top).toBeGreaterThanOrEqual(listBox.top - 0.5)
        expect(box.bottom).toBeLessThanOrEqual(listBox.bottom + 0.5)
      }
    }
  })
}
