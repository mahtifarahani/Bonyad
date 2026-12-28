import type { Page } from 'playwright'

/** Opens the preview's ⋯ menu and returns one of its items. */
export async function previewOption(
  page: Page,
  role: 'menuitem' | 'menuitemcheckbox' | 'menuitemradio',
  name: string,
) {
  const item = page.getByRole(role, { name, exact: true })
  if (!(await item.count()))
    await page
      .getByRole('button', { name: 'گزینه‌های پیش‌نمایش', exact: true })
      .click()
  await item.waitFor()
  return item
}

export async function showPrevious(page: Page) {
  await (await previewOption(page, 'menuitemcheckbox', 'دیدن نسخهٔ قبل')).click()
  // The next call must open the menu again, not find this one closing.
  await page.getByRole('menu').waitFor({ state: 'hidden' })
}
