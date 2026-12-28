import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

const byButton = (name: string) => (page: Page) =>
  page.getByRole('button', { name, exact: true }).click()

const overlays = [
  { name: 'DropdownMenu', open: byButton('حساب'), label: 'سارا محمدی' },
  {
    name: 'ContextMenu',
    open: (page: Page) =>
      page.getByText('راست‌کلیک کنید').click({ button: 'right' }),
    label: 'سفارش',
  },
  {
    name: 'Menubar',
    open: (page: Page) =>
      page.getByRole('menuitem', { name: 'پرونده' }).click(),
    label: 'آخرین پرونده‌ها',
  },
  {
    name: 'Select',
    open: (page: Page) =>
      page.getByRole('combobox', { name: 'شهر فروشگاه' }).click(),
    label: 'شهرها',
  },
  {
    name: 'Combobox',
    open: async (page: Page) => {
      await page.getByRole('combobox', { name: 'جستجوی شهر' }).click()
      await page.keyboard.press('ArrowDown')
    },
    label: 'همهٔ شهرها',
  },
  { name: 'CommandDialog', open: byButton('فرمان‌ها'), label: 'صفحه‌ها' },
]

for (const size of [
  { name: 'desktop', width: 1024, height: 768 },
  { name: 'phone', width: 390, height: 844 },
])
  for (const overlay of overlays)
    test(`${overlay.name}: shadcn's classic markup opens and passes axe on a ${size.name}`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await openStory(page, 'bonyad-menu-label--without-a-group', 'light')
      await overlay.open(page)
      await expect(page.getByText(overlay.label, { exact: true })).toBeVisible()
      const { violations } = await new AxeBuilder({
        page: page as unknown as ConstructorParameters<
          typeof AxeBuilder
        >[0]['page'],
      })
        // A story has no landmarks or page heading.
        .disableRules(['region', 'landmark-one-main', 'page-has-heading-one'])
        .analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`)).toEqual([])
    })
