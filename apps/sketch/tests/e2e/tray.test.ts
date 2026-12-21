import type { ChatEvent, TrayItem } from '../../shared/protocol.ts'
import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { readEvents, waitForTurnEnd } from './events.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const chips = () => page.locator('li[data-kind="item"]')
const frame = () => page.frameLocator('[data-testid="preview-frame"]')
const composer = () =>
  page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
async function post(path: string, body: unknown) {
  return fetch(`${server.origin}/api/sessions/${id}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
async function ended(turn: number) {
  await waitForTurnEnd(id, turn)
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 120000 })
}
async function select() {
  const button = page.getByRole('button', { name: 'انتخاب', exact: true })
  await button.waitFor()
  if ((await button.getAttribute('aria-pressed')) !== 'true')
    await button.click()
}
async function pick() {
  await select()
  const label = frame()
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .getByText('مبلغ تخفیف', { exact: true })
  await label.hover()
  await expect
    .poll(() => frame().locator('[data-sketch-label]').innerText())
    .toContain('مبلغ')
  await label.click()
  await expect.poll(() => chips().count()).toBeGreaterThan(0)
}
async function send(text: string) {
  await composer().fill(text)
  await page.getByTestId('composer-send').click()
}

beforeAll(async () => {
  server = await startSketch({
    port: 6035,
    previewPort: 6036,
    fakeModelPort: 6038,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
  const response = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  id = (await response.json()).id
  const build = await post('messages', { text: 'BUILD' })
  if (build.status !== 202) throw new Error(`BUILD returned ${build.status}`)
  await ended(1)
  await page.goto(`${server.origin}/?s=${id}`)
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .waitFor({ timeout: 120000 })
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('select mode picks into the tray with a PM label and draws a marker', async () => {
  await pick()
  const text = await chips().first().innerText()
  expect(
    await chips().first().getByRole('button', { name: /ستون/ }).count(),
  ).toBe(1)
  expect(text).toContain('مبلغ تخفیف')
  await expect
    .poll(() => frame().locator('[data-sketch-marker="1"]').count())
    .toBeGreaterThan(0)
  const bubble = page.getByTestId('select-bubble').getByRole('textbox')
  await bubble.fill('این ستون را تغییر بده')
  await bubble.press('Enter')
  await expect
    .poll(
      async () =>
        (
          (await fetch(`${server.origin}/api/sessions/${id}/tray`).then((r) =>
            r.json(),
          )) as TrayItem[]
        )[0]?.note,
    )
    .toBe('این ستون را تغییر بده')
  await chips().first().hover()
  await expect
    .poll(() => page.locator('[data-slot="tooltip-content"]').innerText())
    .toContain('این ستون را تغییر بده')
})

test('tray survives a page reload and markers return after a preview reload', async () => {
  await page.reload()
  await expect.poll(() => chips().count()).toBe(1)
  await select()
  await page
    .getByRole('button', { name: 'بارگذاری دوباره', exact: true })
    .click()
  await expect
    .poll(() => frame().locator('[data-sketch-marker="1"]').count(), {
      timeout: 30000,
    })
    .toBeGreaterThan(0)
  expect(
    await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .getAttribute('aria-pressed'),
  ).toBe('true')
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'مبلغ تخفیف' })
    .hover()
  await expect
    .poll(() => frame().locator('[data-sketch-outline]').count())
    .toBe(1)
})

test('shell KeyV uses the physical key and ignores inputs and foreign messages', async () => {
  await composer().focus()
  await page.keyboard.press('v')
  expect(
    await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .getAttribute('aria-pressed'),
  ).toBe('true')
  // Focus leaves the composer (main's rounded corner is not a click target).
  await page.evaluate(() =>
    (document.activeElement as HTMLElement | null)?.blur(),
  )
  await page.evaluate(() => {
    for (const type of ['keydown', 'keyup'])
      document.body.dispatchEvent(
        new KeyboardEvent(type, { code: 'KeyV', key: 'ر', bubbles: true }),
      )
  })
  await expect
    .poll(() =>
      page
        .getByRole('button', { name: 'انتخاب', exact: true })
        .getAttribute('aria-pressed'),
    )
    .toBe('false')
  await page.evaluate(() => window.postMessage({ type: 'sketch:library' }, '*'))
  expect(
    await page
      .getByText('این بخش از کتابخانهٔ پنل است', { exact: true })
      .count(),
  ).toBe(0)
})

test('select mode stays on during a running turn and its notes stay editable; plain text still steers', async () => {
  await select()
  expect((await post('messages', { text: 'SLOW' })).status).toBe(202)
  await page.getByRole('button', { name: 'توقف', exact: true }).waitFor()
  expect(
    await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .isDisabled(),
  ).toBe(false)
  expect(await page.getByTestId('composer-send').isDisabled()).toBe(false)
  await page.getByRole('button', { name: 'توقف', exact: true }).click()
  await ended(2)
  await chips().getByRole('button', { name: 'حذف', exact: true }).click()
  await expect.poll(() => chips().count()).toBe(0)
  expect((await post('messages', { text: 'SLOW' })).status).toBe(202)
  await page.getByRole('button', { name: 'توقف', exact: true }).waitFor()
  await send('plain steering')
  await expect
    .poll(async () =>
      (await readEvents(id)).some(
        (e) => e.type === 'user' && e.steered && e.text === 'plain steering',
      ),
    )
    .toBe(true)
  await ended(3)
})

test('send carries items and clears the tray; SEL_DONE marks done and unanswered items', async () => {
  await pick()
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'تاریخ ایجاد' })
    .getByText('تاریخ ایجاد', { exact: true })
    .click()
  await expect.poll(() => chips().count()).toBe(2)
  await send('SEL_DONE')
  await ended(4)
  expect(
    (await readEvents(id)).find((e) => e.type === 'user' && e.turn === 4),
  ).toMatchObject({
    items: [{ n: 1 }, { n: 2 }],
  })
  expect(
    (await readEvents(id)).find(
      (e): e is Extract<ChatEvent, { type: 'user' }> =>
        e.type === 'user' && e.turn === 4,
    )?.items?.[0]?.selection[0]?.label,
  ).toBe('ستون "مبلغ تخفیف"')
  await expect.poll(() => chips().count()).toBe(0)
  await expect
    .poll(() => frame().locator('[data-sketch-marker]').allTextContents(), {
      timeout: 30000,
    })
    .toEqual(expect.arrayContaining(['۱', '۲']))
  await page
    .getByRole('button', { name: 'بارگذاری دوباره', exact: true })
    .click()
  await expect
    .poll(() => frame().locator('[data-sketch-marker]').allTextContents(), {
      timeout: 30000,
    })
    .toEqual(expect.arrayContaining(['۱', '۲']))
})

test('manual edits preserve outcome markers whose source file did not change', async () => {
  const sent = (await readEvents(id)).find(
    (e) => e.type === 'user' && e.turn === 4,
  )
  if (sent?.type !== 'user') throw new Error('missing selected turn')
  const selection = {
    ...sent.items![0].selection[0],
    tag: 'th',
    snapshotTurn: 4,
  }
  const response = await post('text-edit', {
    selection,
    oldText: 'تاریخ ایجاد',
    newText: 'زمان ایجاد',
  })
  expect(await response.json()).toMatchObject({ patched: true, turn: 5 })
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'زمان ایجاد' })
    .waitFor({ timeout: 30000 })
  await expect
    .poll(() => frame().locator('[data-sketch-marker]').allTextContents())
    .toEqual(expect.arrayContaining(['۱', '۲']))
})

test('SEL_OUT_OF_SCOPE stores scope_warning before turn_end without showing it', async () => {
  await pick()
  await send('SEL_OUT_OF_SCOPE')
  await ended(6)
  const log = await readEvents(id)
  const warning = log.findIndex(
    (e) => e.type === 'scope_warning' && e.turn === 6,
  )
  expect(warning).toBeGreaterThan(-1)
  expect(warning).toBeLessThan(
    log.findIndex((e) => e.type === 'turn_end' && e.turn === 6),
  )
  expect(
    await page.getByRole('region', { name: 'گفتگو', exact: true }).innerText(),
  ).not.toMatch(/scope_warning|خارج از محدوده/)
})

test('an outcome marker follows its element after an edit moves it down', async () => {
  await pick()
  await send('SEL_SHIFT')
  await ended(7)
  await expect
    .poll(() => frame().locator('[data-sketch-marker]').allTextContents(), {
      timeout: 30000,
    })
    .toEqual(['۱'])
})

test('restore clears the tray and persisted items', async () => {
  await pick()
  expect((await post('restore', { turn: 1 })).status).toBe(204)
  await expect.poll(() => chips().count(), { timeout: 10000 }).toBe(0)
  await expect
    .poll(() =>
      fetch(`${server.origin}/api/sessions/${id}/tray`).then((r) => r.json()),
    )
    .toEqual([])
  // The assigned preview port is mapped through the common block as well.
  expect(
    new URL((await page.getByTestId('preview-frame').getAttribute('src'))!)
      .port,
  ).toBe(String(e2ePort(6036)))
})

test('switching to a shorter conversation does not inherit the previous event cursor', async () => {
  const previous = id
  id = (
    await fetch(`${server.origin}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }).then((r) => r.json())
  ).id
  expect((await post('messages', { text: 'SEL_ECHO' })).status).toBe(202)
  await ended(1)
  const items = [
    {
      n: 1,
      note: '',
      selection: [
        {
          id: 'switch',
          file: 'example.tsx',
          line: 1,
          col: 1,
          tag: 'button',
          component: 'Button',
          label: 'دکمهٔ انتخاب‌شده',
          snapshotTurn: 1,
        },
      ],
    },
  ]
  expect(
    (
      await fetch(`${server.origin}/api/sessions/${id}/tray`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
    ).status,
  ).toBe(204)
  await page.evaluate((id) => {
    history.pushState({}, '', `/?s=${id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, id)
  await expect.poll(() => chips().count()).toBe(1)
  expect((await post('restore', { turn: 1 })).status).toBe(204)
  await expect.poll(() => chips().count(), { timeout: 10000 }).toBe(0)
  expect(
    await fetch(`${server.origin}/api/sessions/${previous}/tray`).then((r) =>
      r.json(),
    ),
  ).toEqual([])
})
