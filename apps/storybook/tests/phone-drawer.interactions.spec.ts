import { expect, test } from '@playwright/test'

import { openStory } from './stories'

/** The rule: below 768px every overlay is a full-width drawer at the bottom. */
const OVERLAYS = [
  ['AlertDialog', 'ui-alert-dialog--all-states', '[aria-haspopup="dialog"]'],
  ['Dialog', 'ui-dialog--all-states', '[aria-haspopup="dialog"]'],
  ['Sheet', 'ui-sheet--all-states', '[aria-haspopup="dialog"]'],
  ['DropdownMenu', 'ui-dropdown-menu--all-states', '[aria-haspopup="menu"]'],
  ['Menubar', 'ui-menubar--all-states', '[role="menubar"] [role="menuitem"]'],
  [
    'NavigationMenu',
    'ui-navigation-menu--all-states',
    '[data-slot="navigation-menu-trigger"]',
  ],
  ['Popover', 'ui-popover--all-states', '[aria-haspopup="dialog"]'],
  ['Select', 'ui-select--all-states', '[data-slot="select-trigger"]'],
  ['Sidebar', 'ui-sidebar--all-states', '[data-sidebar="trigger"]'],
  ['Combobox', 'bonyad-combobox--in-a-form', 'input[role="combobox"]'],
  [
    'Autocomplete',
    'bonyad-autocomplete--all-states',
    '[aria-label="نمایش گزینه‌ها"]',
  ],
  ['TokenInput', 'bonyad-token-input--all-states', 'input[role="combobox"]'],
  ['DatePicker', 'bonyad-date-picker--with-value', '[aria-haspopup="dialog"]'],
  ['DateRangePicker', 'bonyad-date-picker--range', '[aria-haspopup="dialog"]'],
  [
    'ColorPicker',
    'bonyad-color-picker--in-popover',
    '[aria-haspopup="dialog"]',
  ],
  ['Tour', 'bonyad-tour--page-tour', 'button:has-text("راهنمای صفحه")'],
  [
    'ImageCropper',
    'bonyad-image-cropper--in-dialog',
    '[aria-haspopup="dialog"]',
  ],
] as const

/** A UI SDK sheet, or a popup that is a drawer through Bonyad's grip. */
const popup = [
  '[data-presentation="sheet"]:not([data-slot$="-viewport"])',
  ':has(> [data-slot="phone-drawer-grip"])',
].join(', ')

for (const [name, story, trigger] of OVERLAYS) {
  test(`${name}: a drawer at the bottom of a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, story, 'light')
    await page.locator(trigger).first().click()

    const drawer = page.locator(popup)
    await expect(drawer).toBeVisible()
    await expect
      .poll(() =>
        drawer.evaluate((el) => {
          const box = el.getBoundingClientRect()
          // Firefox leaves fractions of a pixel (0.00003) after a slide. `+ 0` turns -0 into 0.
          const px = (value: number) => Math.round(value) + 0
          return {
            left: px(box.left),
            right: px(window.document.documentElement.clientWidth - box.right),
            bottom: px(window.innerHeight - box.bottom),
            belowTheTop: box.top > 0,
            bottomRadius: getComputedStyle(el).borderBottomLeftRadius,
            // The drawer can have the focus, but a ring around it runs off the screen.
            outline: getComputedStyle(el).outlineStyle,
          }
        }),
      )
      .toEqual({
        left: 0,
        right: 0,
        bottom: 0,
        belowTheTop: true,
        bottomRadius: '0px',
        outline: 'none',
      })

    // A press beside it closes every one, a confirm too.
    await page.mouse.click(20, 20)
    await expect(drawer).toBeHidden()
  })
}

// One UI SDK sheet, and one popup that Bonyad's grip moves.
for (const [name, story, trigger] of OVERLAYS.filter(([overlay]) =>
  ['DropdownMenu', 'AlertDialog'].includes(overlay),
)) {
  test(`${name}: a short pull goes back, a long one closes it`, async ({
    page,
  }) => {
    // Playwright's WebKit counts `timeStamp` from another moment than `performance.now()`, and the
    // sheet waits for a time that never comes. Browsers use one clock for both.
    await page.addInitScript(() => {
      Object.defineProperty(Event.prototype, 'timeStamp', {
        get: () => performance.now(),
      })
    })
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, story, 'light')
    await page.locator(trigger).first().click()
    const drawer = page.locator(popup)
    await expect(drawer).toBeVisible()
    const top = () => drawer.evaluate((el) => el.getBoundingClientRect().top)
    await expect
      .poll(() =>
        drawer.evaluate(
          (el) => window.innerHeight - el.getBoundingClientRect().bottom,
        ),
      )
      .toBeCloseTo(0, 0)
    const rest = await top()

    const pull = async (distance: number) => {
      await page.mouse.move(195, rest + 8)
      await page.mouse.down()
      await page.mouse.move(195, rest + 8 + distance, { steps: 10 })
      // Held still, so that the distance decides and not the speed.
      await page.waitForTimeout(250)
    }
    await pull(24)
    expect(await top()).toBeGreaterThan(rest + 10)
    await page.mouse.up()
    await expect.poll(top).toBeCloseTo(rest, 0)

    await pull(200)
    await page.mouse.up()
    await expect(drawer).toBeHidden()
  })
}

test('DropdownMenu: stays a menu beside its button on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await openStory(page, 'ui-dropdown-menu--all-states', 'light')
  await page.locator('[aria-haspopup="menu"]').first().click()
  const menu = page.getByRole('menu')
  await expect(menu).toBeVisible()
  expect((await menu.boundingBox())!.width).toBeLessThan(400)
  // The page behind it is not dimmed.
  await expect(menu).toHaveAttribute('data-presentation', 'popover')
  expect(
    await menu.evaluate(
      (el) => getComputedStyle(el, '::backdrop').backgroundColor,
    ),
  ).toBe('rgba(0, 0, 0, 0)')
})
