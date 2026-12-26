import { expect, type Page, test } from '@playwright/test'

import { bodyRows, expectNoAxeViolations } from './helpers'

/** A wide photo, drawn by the browser: no image file in the repository. */
async function photo(page: Page) {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 900
    canvas.height = 600
    const context = canvas.getContext('2d')!
    context.fillStyle = 'teal'
    context.fillRect(0, 0, 900, 600)
    return canvas.toDataURL('image/png').split(',')[1]
  })
  return {
    name: 'mug.png',
    mimeType: 'image/png',
    buffer: Buffer.from(base64, 'base64'),
  }
}

test('a product gets tags and a cropped photo, and its quick look shows them', async ({
  page,
}) => {
  await page.goto('/products?product=3')
  const sheet = page.getByRole('dialog', { name: 'ماگ سرامیکی دست‌ساز' })
  const tags = sheet.getByRole('list', { name: 'برچسب‌ها' })
  await expect(tags.getByRole('listitem')).toHaveText(['دست‌ساز', 'هدیه'])

  await sheet.getByRole('button', { name: 'ویرایش محصول' }).click()
  const dialog = page.getByRole('dialog', { name: 'ویرایش محصول' })
  await dialog.getByRole('combobox', { name: 'برچسب‌ها' }).fill('سرامیک')
  await page.keyboard.press('Enter')
  await expect(dialog.getByText('۳ از ۵')).toBeVisible()

  await dialog.locator('input[type="file"]').setInputFiles(await photo(page))
  await expect(
    dialog.getByRole('group', { name: 'برش عکس محصول' }),
  ).toBeVisible()
  await expectNoAxeViolations(page)

  await dialog.getByRole('button', { name: 'ذخیره', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(tags.getByRole('listitem')).toHaveText([
    'دست‌ساز',
    'هدیه',
    'سرامیک',
  ])
  const image = sheet.getByRole('img', { name: 'عکس ماگ سرامیکی دست‌ساز' })
  await expect(image).toBeVisible()
  // The square that was cropped, not the 3:2 file.
  expect(
    await image.evaluate((img: HTMLImageElement) => [
      img.naturalWidth,
      img.naturalHeight,
    ]),
  ).toEqual([640, 640])
  await expectNoAxeViolations(page)
})

test('the search finds products by a tag', async ({ page }) => {
  await page.goto('/products')
  await expect(bodyRows(page)).toHaveCount(12)
  await page.getByRole('searchbox', { name: 'جستجو' }).fill('دست‌ساز')
  await expect(bodyRows(page)).not.toHaveCount(12)
  await expect(
    bodyRows(page).filter({ hasText: 'ماگ سرامیکی دست‌ساز' }),
  ).toBeVisible()
})
