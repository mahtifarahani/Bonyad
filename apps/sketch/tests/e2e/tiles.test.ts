import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { waitForTurnEnd } from './events.ts'
import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const frame = () => page.frameLocator('iframe[data-testid=preview-frame]')
const tiles = () => page.getByTestId('composer-tiles').locator('li')
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)
async function post(path: string, body: unknown) {
  return fetch(`${server.origin}/api/sessions/${id}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
async function ended(turn: number) {
  await waitForTurnEnd(id, turn)
}

beforeAll(async () => {
  server = await startSketch({
    port: 6060,
    previewPort: 6061,
    fakeModelPort: 6062,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
  id = (
    await fetch(`${server.origin}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }).then((r) => r.json())
  ).id
  const build = await post('messages', { text: 'BUILD' })
  if (build.status !== 202) throw new Error(`BUILD returned ${build.status}`)
  await ended(1)
  await page.route('**/api/sessions/*/files', async (route) => {
    if (route.request().method() !== 'GET') return route.continue()
    const response = await route.fetch()
    const list = await response.json()
    list.push({
      id: 'pdf1',
      name: 'b.pdf',
      kind: 'pdf',
      size: 9000,
      addedAt: 1,
      announcedTurn: null,
    })
    await route.fulfill({ response, json: list })
  })
  await page.goto(`${server.origin}/c/${id}`)
  await frame().getByRole('columnheader').first().waitFor({ timeout: 120000 })
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('files become tinted tiles; an image tile shows its own pixels, an upload shows progress', async () => {
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/sessions/*/files', async (route) => {
    if (route.request().method() === 'POST') await held
    await route.fallback()
  })
  await page.locator('input[type=file]').setInputFiles([
    { name: 'a.png', mimeType: 'image/png', buffer: png },
    {
      name: 'c.yaml',
      mimeType: 'text/yaml',
      buffer: Buffer.from(
        'openapi: 3.0.0\ninfo:\n  title: x\n  version: "1"\npaths: {}\n',
      ),
    },
    { name: 'd.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') },
  ])
  await expect
    .poll(() => page.getByTestId('tile-progress').count())
    .toBeGreaterThan(0)
  expect(
    await page.getByTestId('tile-progress').first().getAttribute('style'),
  ).toContain('scaleX(')
  release()
  await expect.poll(() => tiles().count()).toBe(4)
  await expect
    .poll(() =>
      tiles().filter({ hasText: 'a.png' }).locator('img[src^="blob:"]').count(),
    )
    .toBe(1)
  expect(
    await tiles().filter({ hasText: 'b.pdf' }).getAttribute('data-tint'),
  ).toBe('pdf')
  expect(
    await tiles().filter({ hasText: 'c.yaml' }).getAttribute('data-tint'),
  ).toBe('code')
  expect(
    await tiles().filter({ hasText: 'd.csv' }).getAttribute('data-tint'),
  ).toBe('sheet')
})

test('a selection gets a screenshot tile; the sent message keeps it and focuses the element', async () => {
  const select = page.getByRole('button', { name: 'انتخاب', exact: true })
  if ((await select.getAttribute('aria-pressed')) !== 'true')
    await select.click()
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .getByText('مبلغ تخفیف', { exact: true })
    .click()
  const item = page.locator('li[data-kind="item"]')
  await expect.poll(() => item.count()).toBe(1)
  const thumb = item.getByTestId('tile-thumb')
  await expect
    .poll(
      () => thumb.evaluate((img) => (img as HTMLImageElement).naturalWidth),
      { timeout: 15000 },
    )
    .toBeGreaterThan(0)
  const src = (await thumb.getAttribute('src'))!
  const response = await fetch(server.origin + src)
  expect(response.headers.get('content-type')).toBe('image/png')
  await page.getByRole('button', { name: 'انتخاب', exact: true }).click()
  await page
    .getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
    .fill('SEL_DONE')
  await page.getByTestId('composer-send').click()
  await ended(2)
  const sent = page
    .getByTestId('message-tiles')
    .locator('li[data-kind="sent-item"]')
    .getByTestId('tile-thumb')
  await expect
    .poll(() => sent.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  expect(await page.getByTestId('notes-chip').innerText()).toContain('یادداشت')
  await page.reload()
  await expect
    .poll(() =>
      page
        .getByTestId('message-tiles')
        .locator('li[data-kind="sent-item"]')
        .getByTestId('tile-thumb')
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
  await frame().getByRole('columnheader').first().waitFor({ timeout: 60000 })
  const inner = page.frames().find((f) => f.url().includes('/demo/'))!
  await inner.evaluate(() => {
    const animate = Element.prototype.animate
    ;(window as unknown as { flashes: number }).flashes = 0
    Element.prototype.animate = function (...args: Parameters<typeof animate>) {
      ;(window as unknown as { flashes: number }).flashes++
      return animate.apply(this, args)
    }
  })
  await page.getByTestId('message-tiles').getByRole('button').first().click()
  await expect
    .poll(
      () =>
        inner.evaluate(
          () => (window as unknown as { flashes: number }).flashes,
        ),
      {
        timeout: 15000,
      },
    )
    .toBeGreaterThan(0)
})
