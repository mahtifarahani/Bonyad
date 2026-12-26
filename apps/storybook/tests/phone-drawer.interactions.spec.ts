import { expect, test } from '@playwright/test'

import { openStory } from './stories'

/** The rule: below 768px every overlay is a full-width drawer at the bottom. */
const OVERLAYS = [
  ['AlertDialog', 'ui-alert-dialog--all-states', 'alert-dialog-trigger'],
  ['Dialog', 'ui-dialog--all-states', 'dialog-trigger'],
  ['Sheet', 'ui-sheet--all-states', 'sheet-trigger'],
  ['DropdownMenu', 'ui-dropdown-menu--all-states', 'dropdown-menu-trigger'],
  ['Menubar', 'ui-menubar--all-states', 'menubar-trigger'],
  ['Popover', 'ui-popover--all-states', 'popover-trigger'],
  ['Select', 'ui-select--all-states', 'select-trigger'],
  ['Sidebar', 'ui-sidebar--all-states', 'sidebar-trigger'],
  ['Combobox', 'bonyad-combobox--in-a-form', 'input-group-control'],
  ['DatePicker', 'bonyad-date-picker--with-value', 'date-picker'],
  ['DateRangePicker', 'bonyad-date-picker--range', 'date-range-picker'],
] as const

const popup = ':has(> [data-slot="phone-drawer-grip"])'

for (const [name, story, trigger] of OVERLAYS) {
  test(`${name}: a drawer at the bottom of a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStory(page, story, 'light')
    await page.locator(`[data-slot="${trigger}"]`).first().click()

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
          }
        }),
      )
      .toEqual({
        left: 0,
        right: 0,
        bottom: 0,
        belowTheTop: true,
        bottomRadius: '0px',
      })

    // A press beside it closes every one, a confirm too.
    await page.mouse.click(20, 20)
    // Select stays mounted, hidden, after its first opening.
    await expect(drawer).toBeHidden()
  })
}

test('DropdownMenu: stays a menu beside its button on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await openStory(page, 'ui-dropdown-menu--all-states', 'light')
  await page.locator('[data-slot="dropdown-menu-trigger"]').first().click()
  const menu = page.getByRole('menu')
  await expect(menu).toBeVisible()
  expect((await menu.boundingBox())!.width).toBeLessThan(400)
  await expect(page.locator('[data-slot="phone-drawer-scrim"]')).toBeHidden()
})
