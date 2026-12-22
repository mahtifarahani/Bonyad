import type { Browser, Locator, Page } from 'playwright'

import { cp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { APP_ROOT, chatDir, demoDir, snapshotDir } from '../../server/paths.ts'
import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const frame = () => page.frameLocator('iframe[data-testid=preview-frame]')
const tiles = () => page.locator('li[data-kind="item"]')
const inner = () => page.frames().find((f) => f.url().includes('/demo/'))!

async function select() {
  const button = page.getByRole('button', { name: 'انتخاب', exact: true })
  if ((await button.getAttribute('aria-pressed')) !== 'true')
    await button.click()
}
async function hover(locator: Locator, at: 'start' | 'center' = 'center') {
  const box = (await locator.boundingBox())!
  await page.mouse.move(
    box.x + (at === 'center' ? box.width / 2 : 6),
    box.y + box.height / 2,
  )
}
// The outline and the element, both in iframe pixels.
const rects = (locator: Locator) =>
  locator.evaluate((node) => {
    const read = (el: Element | null) => {
      const r = el?.getBoundingClientRect()
      return r ? [r.left, r.top, r.width, r.height] : null
    }
    return {
      node: read(node),
      outline: read(document.querySelector('[data-sketch-outline]')),
      label: document.querySelector('[data-sketch-label]')?.textContent ?? '',
    }
  })
async function expectOutline(locator: Locator) {
  await hover(locator)
  await vi.waitFor(async () => {
    const { node, outline } = await rects(locator)
    expect(outline).not.toBeNull()
    node!.forEach((value, i) =>
      expect(Math.abs(value - outline![i])).toBeLessThan(1.5),
    )
  })
}

beforeAll(async () => {
  server = await startSketch({
    port: 6043,
    previewPort: 6045,
    fakeModelPort: 6048,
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
  await fetch(`${server.origin}/api/sessions/${id}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'BUILD' }),
  })
  await vi.waitFor(
    async () => {
      const events = await readFile(join(chatDir(id), 'events.ndjson'), 'utf8')
      if (!events.includes('"turn_end"'))
        throw new Error('BUILD has not ended its turn')
    },
    { timeout: 120000 },
  )
  for (const dir of [demoDir(id), snapshotDir(id, 1)])
    await cp(join(APP_ROOT, 'tests/fixtures/selection'), dir, {
      recursive: true,
    })
  await writeFile(join(demoDir(id), '.touch'), '')
  await page.goto(`${server.origin}/c/${id}`)
  await frame().getByRole('columnheader').first().waitFor({ timeout: 120000 })
  await select()
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('the outline is the hovered node at a scaled preview', async () => {
  const scale = await page
    .locator('iframe[data-testid=preview-frame]')
    .evaluate((n) => n.getBoundingClientRect().width / n.clientWidth)
  expect(scale).toBeLessThan(0.7)
  await expectOutline(
    frame().getByRole('columnheader', { name: /نام یادداشت/ }),
  )
  await expectOutline(
    frame().getByRole('cell', { name: 'یادداشت نخست', exact: true }),
  )
  await expectOutline(frame().getByRole('tab').first())
  await expectOutline(frame().getByRole('button', { name: 'افزایش شمارنده' }))
  // 11px at the iframe's scale must still read at 16px or more on screen.
  const { label } = await rects(
    frame().getByRole('button', { name: 'افزایش شمارنده' }).first(),
  )
  expect(label).toContain('دکمه')
  const height = await inner().evaluate(
    () =>
      document.querySelector('[data-sketch-label]')!.getBoundingClientRect()
        .height,
  )
  expect(height * scale).toBeGreaterThanOrEqual(16)
})

test('the ladder climbs from a cell to its row and table', async () => {
  const cell = frame().getByRole('cell', { name: 'یادداشت نخست', exact: true })
  await expectOutline(cell)
  const outline = () =>
    inner().evaluate(() => {
      const el = document.querySelector('[data-sketch-outline]')!
      const r = el.getBoundingClientRect()
      return {
        rect: [r.left, r.top, r.width, r.height],
        label: document.querySelector('[data-sketch-label]')!.textContent,
      }
    })
  await page.keyboard.press('ArrowUp')
  await vi.waitFor(async () => {
    const { label, rect } = await outline()
    expect(label).toContain('ردیف')
    const row = await cell.locator('xpath=ancestor::tr').evaluate((n) => {
      const r = n.getBoundingClientRect()
      return [r.left, r.top, r.width, r.height]
    })
    rect.forEach((v, i) => expect(Math.abs(v - row[i])).toBeLessThan(1.5))
  })
  await page.keyboard.press('ArrowUp')
  await vi.waitFor(async () =>
    expect((await outline()).label).toContain('جدول'),
  )
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await vi.waitFor(async () =>
    expect((await outline()).label).toContain('سلول'),
  )
})

test('a pick opens the bubble; Enter saves the note, Esc on an empty new pick drops it', async () => {
  const header = frame().getByRole('columnheader', { name: /نام یادداشت/ })
  const box = (await header.boundingBox())!
  const bubble = page.getByTestId('select-bubble')
  await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2)
  await page.mouse.click(box.x + box.width - 20, box.y + box.height / 2)
  await bubble.waitFor({ timeout: 300 })
  await bubble.locator('textarea').fill('ستون را پهن‌تر کن')
  await page.keyboard.press('Enter')
  await bubble.waitFor({ state: 'hidden' })
  await expect.poll(() => tiles().count()).toBe(1)
  // reopen through the tile: the saved note is back in the bubble
  await tiles().getByRole('button').first().click()
  await expect
    .poll(() => bubble.locator('textarea').inputValue())
    .toBe('ستون را پهن‌تر کن')
  await page.keyboard.press('Escape')
  await bubble.waitFor({ state: 'hidden' })
  // a new pick that is cancelled with no note leaves nothing behind
  const other = (await frame()
    .getByRole('columnheader', { name: /وضعیت/ })
    .boundingBox())!
  await page.mouse.move(other.x + other.width - 20, other.y + other.height / 2)
  await page.mouse.click(other.x + other.width - 20, other.y + other.height / 2)
  await bubble.waitFor()
  await page.keyboard.press('Escape')
  await bubble.waitFor({ state: 'hidden' })
  await expect.poll(() => tiles().count()).toBe(1)
})

test('focusing an item flashes its outline in the preview', async () => {
  await tiles().getByRole('button').first().click()
  await vi.waitFor(async () =>
    expect(
      await inner().evaluate(() =>
        [...document.querySelectorAll('[data-sketch-selected]')].some((node) =>
          node
            .getAnimations()
            .some((animation) => animation.playState === 'running'),
        ),
      ),
    ).toBe(true),
  )
})

test('the note editor and marker follow the selected instance of a shared card', async () => {
  const card = frame()
    .locator('[data-slot=card]')
    .filter({ hasText: 'کارت دوم' })
    .last()
  await card.scrollIntoViewIfNeeded()
  const box = (await card.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + 6)
  const bubble = page.getByTestId('select-bubble')
  const field = bubble.locator('textarea')
  await field.fill('ویرایش کارت دوم')
  await expect
    .poll(async () => {
      const note = await bubble.boundingBox()
      return note ? Math.abs(note.x + note.width - box.x - box.width) : Infinity
    })
    .toBeLessThan(10)
  await page.keyboard.press('Enter')
  await bubble.waitFor({ state: 'hidden' })
  const pin = frame().locator('[data-sketch-marker="2"]')
  await expect
    .poll(async () => {
      const marker = await pin.boundingBox()
      return marker ? Math.abs(marker.x - box.x - box.width) : Infinity
    })
    .toBeLessThan(10)
})
