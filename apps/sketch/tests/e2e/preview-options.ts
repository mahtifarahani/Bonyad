import type { Page } from 'playwright'

/** Opens the preview's ⋯ menu and returns one of its items. */
export async function previewOption(
  page: Page,
  role: 'menuitem' | 'menuitemcheckbox' | 'menuitemradio',
  name: string,
) {
  if (!(await page.getByRole('menu').count()))
    await page
      .getByRole('button', { name: 'گزینه‌های پیش‌نمایش', exact: true })
      .click()
  const item = page.getByRole(role, { name, exact: true })
  await item.waitFor()
  return item
}

export const showPrevious = async (page: Page) =>
  (await previewOption(page, 'menuitemcheckbox', 'دیدن نسخهٔ قبل')).click()
