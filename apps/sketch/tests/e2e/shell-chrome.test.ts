import type { ModelsResponse, SessionSummary } from '../../shared/protocol'
import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'

import { EFFORT_LABELS } from '../../src/lib/labels'
import { chatId, launchBrowser, settle, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let coupon: SessionSummary
let inventory: SessionSummary
let hostile: SessionSummary
let draft: SessionSummary
const markdown = '# **شرح** `x` [link](u) '.repeat(5)

async function create(text?: string) {
  const response = await fetch(server.origin + '/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'fake-1' }),
  })
  expect(response.status).toBe(201)
  const session = (await response.json()) as SessionSummary
  if (text) {
    const sent = await fetch(
      `${server.origin}/api/sessions/${session.id}/messages`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      },
    )
    expect(sent.ok).toBe(true)
    await vi.waitFor(
      async () => {
        const list = (await fetch(server.origin + '/api/sessions').then((r) =>
          r.json(),
        )) as SessionSummary[]
        expect(list.find((s) => s.id === session.id)?.running).toBe(false)
      },
      { timeout: 120000, interval: 100 },
    )
  }
  return session
}

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  coupon = await create('کوپن تخفیف')
  inventory = await create('موجودی انبار')
  hostile = await create(markdown)
  draft = await create()
}, 180000)

afterAll(async () => {
  await browser?.close()
  await server?.stop()
})
beforeEach(async () => {
  await page?.close()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(server.origin)
})

const sidebar = () =>
  page.getByRole('navigation', { name: 'نوار کناری', exact: true })
const row = (id: string) =>
  sidebar().locator(`[data-testid="session-row"][data-session-id="${id}"]`)

async function expand() {
  const toggle = sidebar().getByRole('button', {
    name: 'باز کردن لیست',
    exact: true,
  })
  if (await toggle.count()) await toggle.click()
}

test('legacy session URL lands on /c/:id', async () => {
  await page.goto(`${server.origin}/?s=${coupon.id}`)
  await expect.poll(() => chatId(page)).toBe(coupon.id)
  expect(new URL(page.url()).search).toBe('')
})

test('typing part of a title leaves one session-row and Escape clears', async () => {
  await page.getByTestId('session-search').fill('کوپن')
  await expect.poll(() => sidebar().getByTestId('session-row').count()).toBe(1)
  expect(await row(coupon.id).count()).toBe(1)
  await page.getByTestId('session-search').press('Escape')
  await expect.poll(() => sidebar().getByTestId('session-row').count()).toBe(3)
  await page.getByTestId('session-search').fill('zzzz')
  await sidebar()
    .getByText('گفتگویی با این عنوان پیدا نشد.', { exact: true })
    .waitFor()
})

async function startRename(id: string) {
  await row(id).hover()
  await row(id)
    .getByRole('button', { name: 'گزینه‌های گفتگو', exact: true })
    .click()
  await page.getByRole('menuitem', { name: 'تغییر نام', exact: true }).click()
}

test('rename by row action persists after reload', async () => {
  await startRename(inventory.id)
  const input = row(inventory.id).getByRole('textbox', { name: 'نام گفتگو' })
  await input.fill('موجودی تازه')
  const saved = page.waitForResponse(
    (r) =>
      r.url().endsWith(`/${inventory.id}/title`) &&
      r.request().method() === 'PUT',
  )
  await input.press('Enter')
  expect((await saved).ok()).toBe(true)
  await page.reload()
  await row(inventory.id)
    .getByRole('button', { name: 'موجودی تازه', exact: true })
    .waitFor()
})

test('rename failure rolls back and Escape or blank cancels', async () => {
  const original = await row(coupon.id)
    .getByRole('button', { name: 'کوپن تخفیف', exact: true })
    .textContent()
  await page.route(`**/api/sessions/${coupon.id}/title`, (route) =>
    route.fulfill({ status: 500 }),
  )
  await startRename(coupon.id)
  const input = row(coupon.id).getByRole('textbox', { name: 'نام گفتگو' })
  await input.fill('نام ناموفق')
  await input.press('Enter')
  await page
    .getByText('تغییر نام انجام نشد. دوباره تلاش کنید.', { exact: true })
    .waitFor()
  await expect
    .poll(() =>
      row(coupon.id)
        .getByRole('button', { name: 'کوپن تخفیف', exact: true })
        .textContent(),
    )
    .toBe(original)
  for (const [value, key] of [
    ['نام لغوشده', 'Escape'],
    ['   ', 'Enter'],
  ]) {
    await startRename(coupon.id)
    await input.fill(value!)
    await input.press(key!)
    expect(
      await row(coupon.id)
        .getByRole('button', { name: 'کوپن تخفیف', exact: true })
        .count(),
    ).toBe(1)
  }
})

test('Mod+B toggles sidebar data-state on Latin and Persian layouts', async () => {
  const state = page.getByTestId('sidebar')
  expect(await state.getAttribute('data-state')).toBe('expanded')
  await page.keyboard.press('ControlOrMeta+b')
  await expect.poll(() => state.getAttribute('data-state')).toBe('collapsed')
  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        code: 'KeyB',
        key: 'ذ',
        bubbles: true,
        ...(/mac/i.test(navigator.platform)
          ? { metaKey: true }
          : { ctrlKey: true }),
      }),
    ),
  )
  await expect.poll(() => state.getAttribute('data-state')).toBe('expanded')
  expect(await page.locator('main').count()).toBe(1)
  const main = await page.locator('main').boundingBox()
  const nav = await sidebar().boundingBox()
  // shadcn's --sidebar-width (16rem).
  expect(nav!.width).toBe(256)
  expect(main!.x + main!.width).toBeLessThanOrEqual(nav!.x)
})

test('rail search expands and focuses; new chat resets without a start step', async () => {
  await page.keyboard.press('ControlOrMeta+b')
  expect(
    await sidebar()
      .getByRole('button', { name: 'گفتگوی تازه', exact: true })
      .count(),
  ).toBe(1)
  await sidebar().getByRole('button', { name: 'جستجو', exact: true }).click()
  expect(
    await page
      .getByTestId('session-search')
      .evaluate((el) => el === document.activeElement),
  ).toBe(true)
  await page.evaluate(() => {
    ;(window as unknown as { newChatEvents: number }).newChatEvents = 0
    window.addEventListener(
      'sketch:new-chat',
      () => (window as unknown as { newChatEvents: number }).newChatEvents++,
    )
  })
  await sidebar()
    .getByRole('button', { name: 'گفتگوی تازه', exact: true })
    .click()
  expect(
    await page.evaluate(
      () => (window as unknown as { newChatEvents: number }).newChatEvents,
    ),
  ).toBe(1)
  expect(
    await sidebar().getByRole('button', { name: 'شروع', exact: true }).count(),
  ).toBe(0)
})

test('a long markdown title stays one clean line', async () => {
  await row(hostile.id).waitFor()
  const title = row(hostile.id).getByRole('button', { name: /^شرح x link/ })
  expect(await title.getAttribute('aria-label')).not.toMatch(/[#*`]/)
  expect((await row(hostile.id).boundingBox())!.height).toBe(32)
  const text = row(hostile.id).locator('[data-session-title]')
  expect(await text.evaluate((el) => getComputedStyle(el).whiteSpace)).toBe(
    'nowrap',
  )
  expect(await text.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
    true,
  )
})

test('draft chat is hidden from sidebar but /c/:id opens', async () => {
  expect(await row(draft.id).count()).toBe(0)
  await page.goto(`${server.origin}/c/${draft.id}`)
  await settle(page)
  expect(chatId(page)).toBe(draft.id)
  await expand()
  expect(await row(draft.id).count()).toBe(0)
  await page.getByRole('region', { name: 'گفتگو', exact: true }).waitFor()
})

test('GET list failure shows retry and recovers after unrouting', async () => {
  await page.route('**/api/sessions', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ status: 500, body: 'x' })
      : route.continue(),
  )
  await page.reload()
  await sidebar()
    .getByText('لیست گفتگوها دریافت نشد.', { exact: true })
    .waitFor()
  await page.unroute('**/api/sessions')
  await sidebar()
    .getByRole('button', { name: 'تلاش دوباره', exact: true })
    .click()
  await row(coupon.id).waitFor()
  expect(
    await sidebar()
      .getByText('لیست گفتگوها دریافت نشد.', { exact: true })
      .count(),
  ).toBe(0)
})

test('loading has six rows and empty has one quiet message', async () => {
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/sessions', async (route) => {
    await held
    await route.fulfill({ json: [] })
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await sidebar().getByText('در حال دریافت گفتگوها…', { exact: true }).waitFor()
  expect(await sidebar().locator('[data-slot="skeleton"]').count()).toBe(6)
  release()
  await sidebar().getByText('هنوز گفتگویی ندارید.', { exact: true }).waitFor()
})

test('group labels, running and approved metadata stay in the sidebar', async () => {
  const now = Date.now()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const list = [
    {
      ...coupon,
      title: 'گفتگوی در جریان',
      turns: 1,
      running: true,
      lastRunAt: now,
    },
    {
      ...inventory,
      title: 'گفتگوی تأییدشده',
      turns: 1,
      approvedAt: now,
      lastRunAt: today.getTime() - 3600000,
    },
    {
      ...hostile,
      title: 'گفتگوی هفتهٔ گذشته',
      turns: 1,
      lastRunAt: today.getTime() - 3 * 86400000,
    },
    {
      ...draft,
      title: 'گفتگوی قدیمی',
      turns: 1,
      lastRunAt: today.getTime() - 20 * 86400000,
    },
  ]
  await page.route('**/api/sessions', (route) => route.fulfill({ json: list }))
  await page.reload()
  for (const name of ['امروز', 'دیروز', 'هفتهٔ گذشته', 'قدیمی‌تر']) {
    await sidebar().getByRole('heading', { name, exact: true }).waitFor()
  }
  expect(
    await row(coupon.id).locator('[aria-label="در حال کار"]').count(),
  ).toBe(1)
  expect(
    await row(inventory.id).getByText('تأییدشده', { exact: true }).count(),
  ).toBe(1)
  await row(coupon.id)
    .getByRole('button', { name: 'گفتگوی در جریان', exact: true })
    .focus()
  // Button fades in (shadcn's transition-all).
  await expect
    .poll(() =>
      row(coupon.id)
        .getByRole('button', { name: 'گزینه‌های گفتگو', exact: true })
        .evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe('1')
})

test('1200 wide with panel open uses a 48px rail without overlapping main', async () => {
  await page.setViewportSize({ width: 1200, height: 900 })
  await page.goto(`${server.origin}/c/${draft.id}`)
  await settle(page)
  await expect
    .poll(() => page.getByTestId('sidebar').getAttribute('data-state'))
    .toBe('collapsed')
  await page.locator('[data-side-panel="open"]').waitFor()
  const rail = await sidebar().boundingBox()
  const main = await page.locator('main').boundingBox()
  // shadcn's --sidebar-width-icon (3rem).
  expect(rail!.width).toBe(48)
  expect(main!.x + main!.width).toBeLessThanOrEqual(rail!.x)
  await expect.poll(() => sidebar().getByTestId('session-row').count()).toBe(0)
  expect(await sidebar().getByTestId('settings-menu-trigger').count()).toBe(1)
  await sidebar()
    .getByRole('button', { name: 'گفتگوی تازه', exact: true })
    .click()
  await expect.poll(() => new URL(page.url()).pathname).toBe('/')
})

test('rail metrics button navigates to /metrics and is current there', async () => {
  const button = page
    .getByTestId('sidebar')
    .getByRole('button', { name: 'معیارها', exact: true })
  await button.click({ timeout: 3000 })
  await expect.poll(() => new URL(page.url()).pathname).toBe('/metrics')
  await expect.poll(() => button.getAttribute('aria-current')).toBe('page')
})

test('settings default model persists and stays checked after reload', async () => {
  const data = (await fetch(server.origin + '/api/models').then((r) =>
    r.json(),
  )) as ModelsResponse
  const model = data.models.find((m) => m.id !== data.default)!
  expect(model).toBeDefined()
  await page.getByTestId('settings-menu-trigger').click()
  await page.getByRole('menuitem', { name: /^مدل / }).click({ timeout: 3000 })
  const label = model.label ?? model.id
  const option = page.getByRole('menuitemradio', { name: label, exact: true })
  await option.click()
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem('sketch.modelDefaults') ?? '{}'),
      ),
    )
    .toEqual({ model: model.id, effort: model.defaultEffort })
  expect(await option.getAttribute('aria-checked')).toBe('true')
  await page.reload()
  await page.getByTestId('settings-menu-trigger').click()
  await page.getByRole('menuitem', { name: /^مدل / }).click()
  expect(await option.getAttribute('aria-checked')).toBe('true')
})

test('settings rail trigger and theme radio stay usable with keyboard', async () => {
  await page.keyboard.press('ControlOrMeta+b')
  const trigger = page.getByTestId('settings-menu-trigger')
  expect(await trigger.getAttribute('aria-label')).toBe('تنظیمات')
  const box = await trigger.boundingBox()
  expect([box!.width, box!.height]).toEqual([36, 36])
  await trigger.focus()
  await trigger.press('Enter')
  const dark = page.getByRole('menuitemradio', {
    name: 'پوستهٔ تیره',
    exact: true,
  })
  await dark.focus()
  await dark.press('Enter')
  await expect.poll(() => dark.getAttribute('aria-checked')).toBe('true')
  expect(await page.evaluate(() => localStorage.getItem('sketch.theme'))).toBe(
    'dark',
  )
  expect(await page.getByText('هماهنگ با سیستم', { exact: true }).count()).toBe(
    0,
  )
  await page.keyboard.press('Escape')
  await expect
    .poll(() => trigger.evaluate((el) => el === document.activeElement))
    .toBe(true)
})

test('settings uses effective defaults, writes effort and opens submenus to the left', async () => {
  await page.evaluate(() =>
    localStorage.setItem(
      'sketch.modelDefaults',
      JSON.stringify({ model: 'missing', effort: 'max' }),
    ),
  )
  await page.reload()
  const data = (await fetch(server.origin + '/api/models').then((r) =>
    r.json(),
  )) as ModelsResponse
  const model = data.models.find((m) => m.id === data.default)!
  await page.getByTestId('settings-menu-trigger').click()
  await page.getByRole('menuitem', { name: /^میزان استدلال / }).click()
  const sub = page.locator('[data-slot="dropdown-menu-sub-content"]')
  await sub.waitFor()
  await expect
    .poll(() => sub.getByRole('menuitemradio', { checked: true }).textContent())
    .toBe(EFFORT_LABELS[model.defaultEffort!])
  const menu = await page.getByTestId('settings-menu').boundingBox()
  const subBox = await sub.boundingBox()
  // shadcn's sub content overlaps its menu by a few pixels.
  expect(subBox!.x + subBox!.width).toBeLessThanOrEqual(menu!.x + 8)
  await sub.getByRole('menuitemradio').last().click()
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem('sketch.modelDefaults') ?? '{}'),
      ),
    )
    .toEqual({ model: model.id, effort: model.efforts.at(-1) })
})

test('settings models loading, failure and no-effort model have quiet states', async () => {
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/models', async (route) => {
    await held
    await route.fulfill({ status: 500 })
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.getByTestId('settings-menu-trigger').click()
  await page
    .getByRole('menuitem', { name: 'در حال دریافت مدل‌ها…', exact: true })
    .waitFor()
  release()
  const failed = page.getByRole('menuitem', {
    name: 'مدل‌ها دریافت نشدند.',
    exact: true,
  })
  await failed.waitFor()
  expect(await failed.getAttribute('aria-disabled')).toBe('true')
  await page.unroute('**/api/models')
  await page.route('**/api/models', (route) =>
    route.fulfill({
      json: {
        default: 'fake-basic',
        models: [{ id: 'fake-basic', label: 'Basic', efforts: [] }],
      },
    }),
  )
  await page.reload()
  await page.getByTestId('settings-menu-trigger').click()
  await page.getByRole('menuitem', { name: 'مدل Basic', exact: true }).waitFor()
  expect(
    await page.getByRole('menuitem', { name: /^میزان استدلال/ }).count(),
  ).toBe(0)
})

async function paletteShortcut(shift = false) {
  const mac = await page.evaluate(() =>
    /mac/i.test(
      (navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ?? navigator.platform,
    ),
  )
  await page.keyboard.press(
    `${mac ? 'Meta' : 'Control'}+${shift ? 'Shift+o' : 'k'}`,
  )
}

const palette = () => page.getByTestId('command-palette')

test('palette Mod+K opens, toggles on Persian layout and restores focus with a fresh query', async () => {
  const trigger = page.getByTestId('session-search')
  await trigger.focus()
  await paletteShortcut()
  await palette().waitFor({ timeout: 3000 })
  const input = palette().getByRole('combobox', { name: 'جستجو و فرمان‌ها' })
  expect(await input.evaluate((el) => el === document.activeElement)).toBe(true)
  expect(await palette().evaluate((el) => getComputedStyle(el).opacity)).toBe(
    '1',
  )
  await input.fill('کوپن')
  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        code: 'KeyK',
        key: 'ن',
        bubbles: true,
        ...(/mac/i.test(
          (navigator as Navigator & { userAgentData?: { platform?: string } })
            .userAgentData?.platform ?? navigator.platform,
        )
          ? { metaKey: true }
          : { ctrlKey: true }),
      }),
    ),
  )
  await palette().waitFor({ state: 'hidden', timeout: 3000 })
  await expect
    .poll(() => trigger.evaluate((el) => el === document.activeElement))
    .toBe(true)
  await page.evaluate(() =>
    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        code: 'KeyK',
        key: 'ن',
        bubbles: true,
        ...(/mac/i.test(navigator.platform)
          ? { metaKey: true }
          : { ctrlKey: true }),
      }),
    ),
  )
  await palette().waitFor({ timeout: 3000 })
  expect(await input.inputValue()).toBe('')
  await input.fill('zzzz-no-match')
  await palette().getByText('نتیجه‌ای پیدا نشد.', { exact: true }).waitFor()
  await page.keyboard.press('Escape')
})

test('palette title search and Enter navigate to the matching chat URL', async () => {
  await paletteShortcut()
  const input = palette().getByRole('combobox', { name: 'جستجو و فرمان‌ها' })
  await input.fill('کوپن', { timeout: 3000 })
  await palette()
    .getByRole('option', { name: /کوپن تخفیف/ })
    .waitFor()
  await input.press('Enter')
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/c/${coupon.id}`)
  await palette().waitFor({ state: 'hidden' })
})

test('palette dark theme is immediate and persists after reload', async () => {
  await paletteShortcut()
  await palette().getByRole('combobox').fill('پوستهٔ تیره', { timeout: 3000 })
  await palette()
    .getByRole('option', { name: 'پوستهٔ تیره', exact: true })
    .click()
  await expect
    .poll(() => page.locator('html').getAttribute('class'))
    .toContain('dark')
  expect(await page.evaluate(() => localStorage.getItem('sketch.theme'))).toBe(
    'dark',
  )
  await page.reload()
  expect(await page.locator('html').getAttribute('class')).toContain('dark')
})

test('unknown route shows the not-found copy', async () => {
  await page.goto(server.origin + '/nope')
  const notFound = page.getByText('این صفحه پیدا نشد.', { exact: true })
  await expect.poll(() => notFound.isVisible(), { timeout: 3000 }).toBe(true)
  expect(new URL(page.url()).pathname).toBe('/nope')
})

test('new-chat global shortcut resets at home and navigates from metrics', async () => {
  await page.evaluate(() => {
    ;(window as unknown as { ps3NewChats: number }).ps3NewChats = 0
    window.addEventListener(
      'sketch:new-chat',
      () => (window as unknown as { ps3NewChats: number }).ps3NewChats++,
    )
  })
  await paletteShortcut(true)
  expect(
    await page.evaluate(
      () => (window as unknown as { ps3NewChats: number }).ps3NewChats,
    ),
  ).toBe(1)
  await page.goto(server.origin + '/metrics')
  await paletteShortcut()
  await palette().waitFor({ timeout: 3000 })
  expect(
    await palette()
      .getByRole('option', { name: 'رفتن به معیارها', exact: true })
      .count(),
  ).toBe(0)
  await page.keyboard.press('Escape')
  await paletteShortcut(true)
  await expect.poll(() => new URL(page.url()).pathname).toBe('/')
})

test('skip link is first in DOM focus order and reaches the only main', async () => {
  const first = await page.evaluate(
    () =>
      document.querySelector('a[href],button,input,textarea,[tabindex="0"]')
        ?.textContent,
  )
  expect(first).toBe('پرش به محتوای اصلی')
  const skip = page.getByRole('link', {
    name: 'پرش به محتوای اصلی',
    exact: true,
  })
  await skip.focus()
  await skip.press('Enter')
  expect(
    await page.locator('main').evaluate((el) => el === document.activeElement),
  ).toBe(true)
})

test('palette caps recent chats at five, search at fifty and keeps safe distinct titles', async () => {
  const list = Array.from({ length: 55 }, (_, i) => ({
    ...coupon,
    id: `palette-${i}`,
    title: i === 54 ? markdown : `عنوان مشترک ${i}`,
    turns: 1,
    createdAt: i + 1,
    lastRunAt: i + 1,
  }))
  await page.route('**/api/sessions', (route) => route.fulfill({ json: list }))
  await page.reload()
  await paletteShortcut()
  const recent = palette().getByRole('group', {
    name: 'گفتگوهای اخیر',
    exact: true,
  })
  await expect.poll(() => recent.getByRole('option').count()).toBe(5)
  expect(
    await recent.getByRole('option', { name: /^شرح x link/ }).count(),
  ).toBe(1)
  expect(
    await recent.getByRole('option', { name: /عنوان مشترک 53/ }).count(),
  ).toBe(1)
  expect((await recent.getByRole('option').nth(0).boundingBox())!.height).toBe(
    32,
  )
  await palette().getByRole('combobox').fill('عنوان مشترک')
  await expect.poll(() => palette().getByRole('option').count()).toBe(50)
})

test('palette chat loading and retry remain available without closing', async () => {
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/sessions', async (route) => {
    await held
    await route.fulfill({ status: 500 })
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.getByTestId('session-search').waitFor()
  await paletteShortcut()
  await palette().getByText('در حال دریافت گفتگوها…', { exact: true }).waitFor()
  expect(await palette().locator('[data-slot="skeleton"]').count()).toBe(2)
  release()
  const retry = palette().getByRole('option', {
    name: 'گفتگوها دریافت نشدند. تلاش دوباره',
    exact: true,
  })
  await retry.waitFor()
  await page.unroute('**/api/sessions')
  await retry.click()
  await palette()
    .getByRole('option', { name: /کوپن تخفیف/ })
    .waitFor()
  expect(await palette().isVisible()).toBe(true)
})

test('palette shortcut is ignored while a different modal is open', async () => {
  await page.goto(server.origin + '/')
  await settle(page)
  // Any open modal dialog (a restore confirmation, a sheet) owns the keyboard.
  await page.evaluate(() => {
    const dialog = document.createElement('div')
    dialog.id = 'other-modal'
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-modal', 'true')
    dialog.setAttribute('aria-label', 'ذخیرهٔ تغییرات')
    dialog.textContent = 'ذخیرهٔ تغییرات'
    document.body.append(dialog)
  })
  await paletteShortcut()
  expect(await palette().count()).toBe(0)
  await page.evaluate(() => document.getElementById('other-modal')?.remove())
  await paletteShortcut()
  await palette().waitFor()
})

test("palette popup is shadcn's command dialog: centred, a third down, settled open", async () => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await paletteShortcut()
  await palette().waitFor()
  const viewport = page.viewportSize()!
  const box = await palette().boundingBox()
  // DialogContent's sm:max-w-md, CommandDialog's top-1/3.
  expect(box!.width).toBe(448)
  expect(Math.round(box!.y)).toBe(Math.round(viewport.height / 3))
  expect(box!.x + box!.width / 2).toBe(viewport.width / 2)
  await expect
    .poll(() => palette().evaluate((el) => getComputedStyle(el).opacity))
    .toBe('1')
})
