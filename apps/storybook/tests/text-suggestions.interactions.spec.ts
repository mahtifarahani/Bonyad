import { expect, type Locator, test } from '@playwright/test'

import { openStory } from './stories'

/** Where the browser itself draws a character of a textarea: its text laid out again in a `div`. */
const characterRect = (field: Locator, index: number) =>
  field.evaluate((el: HTMLTextAreaElement, at) => {
    const style = getComputedStyle(el)
    const copy = document.createElement('div')
    for (const name of style)
      copy.style.setProperty(name, style.getPropertyValue(name))
    const box = el.getBoundingClientRect()
    Object.assign(copy.style, {
      position: 'fixed',
      inset: 'auto',
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      margin: '0',
      whiteSpace: 'pre-wrap',
    })
    copy.textContent = el.value
    document.body.append(copy)
    const range = document.createRange()
    range.setStart(copy.firstChild!, at)
    range.setEnd(copy.firstChild!, at + 1)
    const { left, right, bottom } = range.getBoundingClientRect()
    copy.remove()
    return { left, right, bottom }
  }, index)

const placeOf = async (list: Locator) => {
  // The first frame is transparent, smaller and higher: the style it opens from.
  await expect(list).toHaveCSS('opacity', '1')
  return list.evaluate(async (el) => {
    // Where it rests, not a frame of its opening.
    await Promise.allSettled(el.getAnimations().map((a) => a.finished))
    const { left, right, top, bottom } = el.getBoundingClientRect()
    return { left, right, top, bottom }
  })
}

const caretToEnd = (field: Locator) =>
  field.evaluate((el: HTMLTextAreaElement) => {
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
    return el.value.length
  })

const LIST = '[data-slot="trigger-menu-content"]'

test.describe('TriggerMenu', () => {
  for (const [name, text] of [
    ['after Persian on a wrapped line', null],
    ['after a Latin word', 'نشانی تازه: Tehran Office '],
    ['after a Persian word on a second line', 'سلام\nلطفاً '],
    ['alone', ''],
  ] as const)
    test(`opens at the caret in right-to-left text: ${name}`, async ({
      page,
    }) => {
      await openStory(page, 'bonyad-trigger-menu--all-states', 'light')
      const field = page.getByRole('textbox', { name: 'یادداشت داخلی' })
      if (text !== null) await field.fill(text)
      const index = await caretToEnd(field)
      await page.keyboard.type('@')
      const list = page.locator(LIST).first()
      const place = await placeOf(list)
      const at = await characterRect(field, index)
      // The start side is the right one.
      expect(Math.abs(place.right - at.right)).toBeLessThan(3)
      expect(place.top - at.bottom).toBeGreaterThan(0)
      expect(place.top - at.bottom).toBeLessThan(16)

      // It stays there while the search gets longer.
      await page.keyboard.type('س')
      await expect(page.getByRole('option')).not.toHaveCount(4)
      expect((await placeOf(list)).right).toBeCloseTo(place.right, 0)
    })

  test('a real key press searches past a zero-width non-joiner', async ({
    page,
  }) => {
    await openStory(page, 'bonyad-trigger-menu--all-states', 'light')
    const field = page.getByRole('textbox', { name: 'یادداشت داخلی' })
    await field.fill('')
    await field.pressSequentially('@علی\u200cر')
    await expect(page.getByRole('option')).toHaveText(['علی\u200cرضا کریمی'])
    await page.keyboard.press('Enter')
    await expect(field).toHaveValue('@علی\u200cرضا کریمی ')
    await expect(field).toBeFocused()
  })

  test('on a phone: not a drawer, and clear of the on-screen keyboard', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // Playwright has no on-screen keyboard: this is what one does to the visible part of the page.
      Object.defineProperty(VisualViewport.prototype, 'height', {
        get: () => 330,
      })
    })
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, 'bonyad-trigger-menu--all-states', 'light')
    const field = page.getByRole('textbox', { name: 'یادداشت داخلی' })
    await caretToEnd(field)
    await page.keyboard.type(' @')
    const list = page.locator(LIST).first()
    // It is drawn for a frame before it is placed.
    await expect(async () => {
      const place = await placeOf(list)
      expect(place.left).toBeGreaterThanOrEqual(0)
      expect(place.right).toBeLessThanOrEqual(390)
      expect(place.top).toBeGreaterThanOrEqual(0)
      expect(place.bottom).toBeLessThanOrEqual(330)
    }).toPass({ timeout: 2000 })
    await expect(field).toBeFocused()
    const row = await page.getByRole('option').first().boundingBox()
    expect(row!.height).toBeGreaterThanOrEqual(44)
  })
})

test.describe('on a phone with a touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('Autocomplete: the drawer takes any text, and keeps it', async ({
    page,
  }) => {
    await openStory(page, 'bonyad-autocomplete--all-states', 'light')
    const field = page.locator('#job')
    await field.tap()
    const drawer = page.locator('[data-slot="autocomplete-content"]:visible')
    await expect(drawer).toHaveAttribute('data-presentation', 'sheet')
    await field.fill('مشاور')
    await page.keyboard.press('Enter')
    await expect(drawer).toBeHidden()
    await expect(field).toHaveValue('مشاور')
  })

  test('TokenInput: a text left in the drawer becomes a token', async ({
    page,
  }) => {
    await openStory(page, 'bonyad-token-input--all-states', 'light')
    const field = page.locator('#tags')
    await field.tap()
    const drawer = page.locator('[data-slot="combobox-content"]:visible')
    await expect(drawer).toHaveAttribute('data-presentation', 'sheet')
    await field.fill('عمده،')
    await field.fill('تازه')
    await page.touchscreen.tap(20, 20)
    await expect(drawer).toBeHidden()
    await expect(
      page.getByRole('button', { name: /^حذف/ }).filter({ visible: true }),
    ).toHaveCount(4 + 3 + 2)
    await expect(field).toHaveValue('')

    // Without suggestions there is nothing to open.
    await page.locator('#keywords').tap()
    await page.keyboard.type('کیف،')
    await expect(page.getByRole('button', { name: 'حذف کیف' })).toBeVisible()
    await expect(drawer).toBeHidden()
  })
})
