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
    await expect(lastTab).toHaveAttribute('aria-selected', 'true')

    await expect
      .poll(async () => {
        const box = await rect(lastTab)
        return box.left >= listBox.left - 1 && box.right <= listBox.right + 1
      })
      .toBe(true)

    // Navigating back to the first tab brings it back into view.
    await page.keyboard.press('Home')
    await expect(firstTab).toHaveAttribute('aria-selected', 'true')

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
    await expect(lastTab).toHaveAttribute('aria-selected', 'true')

    const listBox = await rect(list)
    await expect
      .poll(async () => {
        const box = await rect(lastTab)
        return box.left >= listBox.left - 1 && box.right <= listBox.right + 1
      })
      .toBe(true)
  })

  for (const selected of ['غذای اصلی', 'سالاد']) {
    test(`Tabs (${direction}): counts that arrive late keep ${selected} in view`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await openStory(page, 'bonyad-tabs--late-counts', 'light', direction)

      const list = page.locator('[data-slot="tabs-list"]')
      const tab = page.getByRole('tab', { name: selected })
      // The first one is selected from the start, the other by the person.
      await tab.click()
      await page.getByRole('button', { name: 'رسیدن شمارنده‌ها' }).click()
      await expect(tab).toContainText('۱٬۲۵۰')

      const listBox = await rect(list)
      await expect
        .poll(async () => {
          const box = await rect(tab)
          return box.left >= listBox.left - 1 && box.right <= listBox.right + 1
        })
        .toBe(true)
    })
  }

  test(`Tabs (${direction}): counts that arrive late don't undo the person's own scroll`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-tabs--late-counts', 'light', direction)

    const list = page.locator('[data-slot="tabs-list"]')
    await list.evaluate(async (el) => {
      const scrolled = new Promise((resolve) =>
        el.addEventListener('scroll', resolve, { once: true }),
      )
      el.scrollLeft = 0
      await scrolled
    })
    await page.getByRole('button', { name: 'رسیدن شمارنده‌ها' }).click()
    await expect(page.getByRole('tab').first()).toContainText('۱٬۲۵۰')
    // Two frames: the observer has run.
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    expect(await list.evaluate((el) => el.scrollLeft)).toBe(0)
  })

  for (const width of [390, 1024]) {
    test(`Tabs (${direction}): a wide row scrolls inside a dialog at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 })
      await openStory(page, 'bonyad-tabs--in-dialog', 'light', direction)
      await page.getByRole('button', { name: 'منوی کافه' }).click()

      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      const list = dialog.locator('[data-slot="tabs-list"]')
      const widths = await dialog.evaluate((el) => [
        el.scrollWidth,
        el.clientWidth,
      ])
      expect(widths[0]).toBeLessThanOrEqual(widths[1])
      expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
        true,
      )
    })
  }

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

      const triggers = list.getByRole('tab')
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

for (const [name, story] of [
  ['capsule', 'bonyad-tabs--scroll-default'],
  ['line', 'bonyad-tabs--scroll-line'],
] as const) {
  test(`Tabs (${name}): the indicator starts on its tab, it does not slide in`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const moves: string[] = []
      Object.assign(window, { moves })
      addEventListener(
        'transitionrun',
        (event) => {
          if (
            (event.target as Element).matches('[data-slot="tabs-indicator"]')
          ) {
            moves.push(event.propertyName)
          }
        },
        true,
      )
    })
    // A web font that arrives late changes the width of the tabs, and the indicator follows.
    await page.route(/\.woff2/, (route) => route.abort())
    // Not openStory(): it turns transitions off.
    await page.goto(
      `/iframe.html?id=${story}&viewMode=story&globals=direction:rtl;locale:fa-IR`,
    )
    const moves = () =>
      page.evaluate(() => (window as unknown as { moves: string[] }).moves)

    const indicator = page.locator('[data-slot="tabs-indicator"]').first()
    await expect(indicator).toHaveAttribute('data-visible')
    await expect(indicator).toBeVisible()
    expect(await moves()).toEqual([])

    // It still slides from one tab to the next.
    await page.getByRole('tab').nth(1).click()
    await expect.poll(moves).toContain('transform')
  })
}
