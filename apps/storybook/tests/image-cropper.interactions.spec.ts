import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

const openDialog = async (page: Page) => {
  await openStory(page, 'bonyad-image-cropper--in-dialog', 'light')
  await page.getByRole('button', { name: 'برش عکس محصول' }).click()
  const selection = page.getByRole('slider', { name: 'بخش برش' })
  await expect(selection).toHaveAttribute('aria-valuetext', '۶۴۰ × ۶۴۰')
  // Waits for the dialog to stand still.
  await selection.click({ trial: true })
  return selection
}

test('ImageCropper: dragging down in the phone drawer moves the selection, not the drawer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const selection = await openDialog(page)
  const drawer = page.getByRole('dialog')
  const [before, rest] = [
    (await selection.boundingBox())!,
    (await drawer.boundingBox())!,
  ]
  const x = before.x + before.width / 2
  const y = before.y + before.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 30, y + 250, { steps: 12 })
  expect((await drawer.boundingBox())!.y).toBeCloseTo(rest.y, 0)
  const moved = (await selection.boundingBox())!
  expect(moved.x - before.x).toBeCloseTo(30, 0)
  expect(moved.y).toBeGreaterThan(before.y)
  await page.mouse.up()
  await expect(drawer).toBeVisible()

  // The image outside the selection doesn't pull the drawer either.
  const viewport = (await page
    .locator('[data-slot="image-cropper-viewport"]')
    .boundingBox())!
  await page.mouse.move(viewport.x + 6, viewport.y + 6)
  await page.mouse.down()
  await page.mouse.move(viewport.x + 6, viewport.y + 250, { steps: 12 })
  await page.waitForTimeout(250)
  await page.mouse.up()
  await expect(drawer).toBeVisible()
  expect((await drawer.boundingBox())!.y).toBeCloseTo(rest.y, 0)
})

test('ImageCropper: a corner keeps the square, and the saved file is the crop', async ({
  page,
}) => {
  const selection = await openDialog(page)
  const corner = (await page
    .getByRole('slider', { name: 'گوشهٔ پایین راست' })
    .boundingBox())!
  await page.mouse.move(corner.x + 8, corner.y + 8)
  await page.mouse.down()
  await page.mouse.move(corner.x - 52, corner.y - 52, { steps: 8 })
  await page.mouse.up()
  const box = (await selection.boundingBox())!
  expect(box.width).toBeCloseTo(box.height, 0)
  await expect(selection).not.toHaveAttribute('aria-valuetext', '۶۴۰ × ۶۴۰')

  await page.getByRole('button', { name: 'ذخیرهٔ عکس' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  const image = page.getByRole('img')
  await expect(image).toBeVisible()
  await expect
    .poll(() =>
      image.evaluate((el: HTMLImageElement) => [
        el.naturalWidth,
        el.naturalHeight,
      ]),
    )
    .toEqual([400, 400])
})

test('ImageCropper: a finger in the phone drawer moves the selection too', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can send real touches.')
  await page.setViewportSize({ width: 390, height: 844 })
  const selection = await openDialog(page)
  const drawer = page.getByRole('dialog')
  const before = (await selection.boundingBox())!
  const rest = (await drawer.boundingBox())!
  const x = before.x + before.width / 2
  const y = before.y + before.height / 2
  const touch = await page.context().newCDPSession(page)
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y }],
  })
  for (let step = 1; step <= 10; step++)
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + step * 3, y: y + step * 20 }],
    })
  expect((await drawer.boundingBox())!.y).toBeCloseTo(rest.y, 0)
  expect((await selection.boundingBox())!.x - before.x).toBeCloseTo(30, 0)
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(drawer).toBeVisible()
})
