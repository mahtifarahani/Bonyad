import { expect, test } from '@playwright/test'

test('the workspace switcher carries and clears the URL across pages', async ({
  page,
}) => {
  await page.goto('/orders')
  const switcher = page.getByRole('combobox', { name: 'انتخاب فضای کاری' })
  await switcher.click()
  await page.getByRole('option', { name: 'شعبهٔ تهران' }).click()
  await expect(page).toHaveURL(/workspace=tehran/)
  await page.getByRole('link', { name: 'داشبورد', exact: true }).first().click()
  await expect(page).toHaveURL(/\/dashboard\?workspace=tehran/)
  await expect(switcher).toHaveText('شعبهٔ تهران')
  await switcher.click()
  await page.getByRole('option', { name: 'همهٔ شعب' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(switcher).toHaveText('همهٔ شعب')
})
