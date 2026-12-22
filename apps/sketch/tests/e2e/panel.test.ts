import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { launchBrowser, settle, startSketch } from './server.ts'
import { previewOption } from './preview-options.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const main = () => page.locator('[data-side-panel]')
const width = () =>
  main().evaluate((element) => element.getBoundingClientRect().width)

async function setOpen(open: boolean, wait = true) {
  if (
    (await main().getAttribute('data-side-panel')) !==
    (open ? 'open' : 'closed')
  ) {
    if (open) await page.keyboard.press('ControlOrMeta+Backslash')
    else
      await page.getByRole('button', { name: 'بستن پنل', exact: true }).click()
  }
  await expect
    .poll(() => main().getAttribute('data-side-panel'))
    .toBe(open ? 'open' : 'closed')
  if (wait) await settle(page)
}

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser({ motion: true })
  page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const response = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  id = (await response.json()).id
  const build = await fetch(`${server.origin}/api/sessions/${id}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'BUILD' }),
  })
  if (build.status !== 202) throw new Error(`BUILD returned ${build.status}`)
  await page.goto(`${server.origin}/c/${id}`)
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .waitFor({ timeout: 120000 })
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 120000 })
  await settle(page)
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('the split survives a reload and the panel keeps its iframe when closed and reopened', async () => {
  expect(await width()).toBeCloseTo(420, 0)
  const handle = page.getByTestId('split-handle')
  await handle.waitFor()
  expect(await handle.getAttribute('aria-label')).toBe('تغییر اندازهٔ پیش‌نمایش')
  const box = (await handle.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x - 100, box.y + box.height / 2, { steps: 10 })
  await page.mouse.up()
  await expect.poll(width).toBeGreaterThan(500)
  const resized = await width()
  await page.reload()
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .waitFor()
  await expect.poll(width).toBeCloseTo(resized, 0)
  await page.getByTestId('preview-frame').evaluate((element) => {
    const iframe = element as HTMLIFrameElement & {
      savedWindow?: Window | null
    }
    iframe.savedWindow = iframe.contentWindow
  })
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .locator('html')
    .evaluate(() => {
      ;(window as Window & { splitMarker?: string }).splitMarker =
        'split-frame-survived'
    })
  await setOpen(false)
  expect(await page.getByTestId('preview-frame').count()).toBe(1)
  expect(
    await page
      .getByTestId('preview-frame')
      .evaluate((element) => !!element.closest('[inert]')),
  ).toBe(true)
  await setOpen(true)
  expect(
    await page.getByTestId('preview-frame').evaluate((element) => {
      const iframe = element as HTMLIFrameElement & {
        savedWindow?: Window | null
      }
      return iframe.contentWindow === iframe.savedWindow
    }),
  ).toBe(true)
  expect(
    await page
      .frameLocator('[data-testid="preview-frame"]')
      .locator('html')
      .evaluate(
        () => (window as Window & { splitMarker?: string }).splitMarker,
      ),
  ).toBe('split-frame-survived')
  await expect.poll(width).toBeCloseTo(resized, 0)
  await handle.dblclick()
  await expect.poll(width).toBeCloseTo(420, 0)
})

test('panel slides can reverse without losing the iframe and disable its pointer events', async () => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .waitFor()
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .locator('html')
    .evaluate(() => {
      ;(window as Window & { splitMarker?: string }).splitMarker =
        'split-frame-survived'
    })
  const iframe = page.getByTestId('preview-frame')
  await setOpen(false, false)
  await expect
    .poll(() =>
      iframe.evaluate((element) => getComputedStyle(element).pointerEvents),
    )
    .toBe('none')
  await setOpen(true, false)
  await settle(page)
  await expect
    .poll(() =>
      iframe.evaluate((element) => getComputedStyle(element).pointerEvents),
    )
    .toBe('auto')
  expect(
    await page
      .frameLocator('[data-testid="preview-frame"]')
      .locator('html')
      .evaluate(
        () => (window as Window & { splitMarker?: string }).splitMarker,
      ),
  ).toBe('split-frame-survived')
  await setOpen(false)
  // Closed: main takes the whole width; the conversation column inside re-centres itself (CH).
  await expect
    .poll(async () => {
      const box = (await main().boundingBox())!
      const group = (await page
        .locator('[data-slot="resizable-panel-group"]')
        .boundingBox())!
      return Math.round(group.width - box.width)
    })
    .toBe(0)
  await setOpen(true)
  await expect.poll(width).toBeCloseTo(420, 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('blocked localStorage does not break the split or resizing', async () => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage blocked')
      },
    })
  })
  await page.reload()
  const handle = page.getByTestId('split-handle')
  await handle.waitFor()
  await expect.poll(width).toBeCloseTo(420, 0)
  await handle.focus()
  await page.keyboard.press('ArrowLeft')
  await expect.poll(width).toBeGreaterThan(420)
  await handle.dblclick()
  await expect.poll(width).toBeCloseTo(420, 0)
  await setOpen(false)
  await setOpen(true)
  await expect.poll(width).toBeCloseTo(420, 0)
})

test('preview width menu switches the iframe to 1280 pixels', async () => {
  const frameWidth = () =>
    page
      .frameLocator('[data-testid="preview-frame"]')
      .locator('html')
      .evaluate(() => innerWidth)
  await expect.poll(frameWidth).toBe(1440)
  await (await previewOption(page, 'menuitemradio', '۱۲۸۰')).click()
  await settle(page)
  await expect.poll(frameWidth).toBe(1280)
})

test('panel width disables real size and returning to 1440 restores it', async () => {
  const realSize = async () => {
    const item = await previewOption(page, 'menuitemcheckbox', 'اندازهٔ واقعی')
    const disabled = await item.getAttribute('aria-disabled')
    await page.keyboard.press('Escape')
    await item.waitFor({ state: 'hidden' })
    return disabled === 'true' ? 'off' : 'on'
  }
  await (await previewOption(page, 'menuitemradio', 'هم‌عرض پنل')).click()
  await settle(page)
  expect(await realSize()).toBe('off')
  await (await previewOption(page, 'menuitemradio', '۱۴۴۰')).click()
  await settle(page)
  expect(await realSize()).toBe('on')
})

test('the size buttons show the page as a phone and a tablet see it', async () => {
  const frameWidth = () =>
    page
      .frameLocator('[data-testid="preview-frame"]')
      .locator('html')
      .evaluate(() => innerWidth)
  const size = (name: string) =>
    page.getByRole('button', { name, exact: true }).click()
  await size('موبایل')
  await expect.poll(frameWidth).toBe(390)
  await size('تبلت')
  await expect.poll(frameWidth).toBe(820)
  await size('دسکتاپ')
  await expect.poll(frameWidth).toBe(1440)
})

test('tabs preserve the iframe and route, and activity disables selection', async () => {
  const frame = page.frameLocator('[data-testid="preview-frame"]')
  await frame.locator('html').evaluate(() => {
    ;(window as Window & { panelMarker?: string }).panelMarker = 'tabs-survived'
    parent.postMessage(
      { type: 'sketch:route', path: '/selection/second?range=week' },
      '*',
    )
  })
  const route = page.getByRole('textbox', { name: 'مسیر صفحه', exact: true })
  await expect
    .poll(() => route.inputValue())
    .toBe('/selection/second?range=week')
  await page.getByRole('button', { name: 'انتخاب', exact: true }).click()
  await page.getByRole('tab', { name: 'فعالیت', exact: true }).click()
  expect(
    await page
      .getByRole('region', { name: 'پیش‌نمایش', exact: true })
      .isVisible(),
  ).toBe(false)
  expect(
    await page.getByTestId('side-panel').getByRole('tabpanel').count(),
  ).toBe(1)
  expect(
    await page
      .getByTestId('side-panel')
      .getByRole('tabpanel', { includeHidden: true })
      .count(),
  ).toBe(3)
  expect(await page.getByTestId('preview-frame').count()).toBe(1)
  await page.keyboard.press('v')
  await page.getByRole('tab', { name: 'پیش‌نمایش', exact: true }).click()
  expect(
    await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .getAttribute('aria-pressed'),
  ).toBe('false')
  expect(await route.inputValue()).toBe('/selection/second?range=week')
  expect(
    await frame
      .locator('html')
      .evaluate(
        () => (window as Window & { panelMarker?: string }).panelMarker,
      ),
  ).toBe('tabs-survived')
  await page.getByRole('tab', { name: /نسخه‌ها/ }).click()
  expect(await page.getByRole('tabpanel', { name: /نسخه‌ها/ }).isVisible()).toBe(
    true,
  )
  await page.getByRole('tab', { name: 'پیش‌نمایش', exact: true }).click()
})

test('the close button preserves the iframe when the panel reopens', async () => {
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .locator('html')
    .evaluate(() => {
      ;(window as Window & { panelMarker?: string }).panelMarker =
        'close-survived'
    })
  await page.getByRole('button', { name: 'بستن پنل', exact: true }).click()
  await expect.poll(() => main().getAttribute('data-side-panel')).toBe('closed')
  expect(await page.getByTestId('preview-frame').count()).toBe(1)
  await setOpen(true)
  expect(
    await page
      .frameLocator('[data-testid="preview-frame"]')
      .locator('html')
      .evaluate(
        () => (window as Window & { panelMarker?: string }).panelMarker,
      ),
  ).toBe('close-survived')
})

test('open in a new tab follows the current preview route', async () => {
  await page
    .frameLocator('[data-testid="preview-frame"]')
    .locator('html')
    .evaluate(() => {
      parent.postMessage(
        { type: 'sketch:route', path: '/selection/second?range=week' },
        '*',
      )
    })
  const link = await previewOption(page, 'menuitem', 'باز کردن در زبانهٔ تازه')
  await expect
    .poll(() => link.getAttribute('href'))
    .toMatch(new RegExp(`/demo/${id}/selection/second\\?range=week$`))
})
