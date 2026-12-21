import type { SessionSummary } from '../../shared/protocol'
import type { Browser, Page } from 'playwright'

import { AxeBuilder } from '@axe-core/playwright'
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'

import { launchBrowser, settle, startSketch } from './server.ts'

// axe on the shell's screens, as apps/demo's e2e does for the panel. The preview iframe is the
// demo's own page (checked by check_preview), not the shell.
let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let built: SessionSummary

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

async function axeViolations(popup?: string) {
  await settle(page)
  // An open menu is portalled to <body>; axe's best-practice `region` rule does not exempt a
  // role="menu" popup, so a popup is checked on its own, with every other rule.
  const builder = new AxeBuilder({ page }).exclude('iframe')
  if (popup) builder.include(popup).disableRules(['region'])
  const { violations } = await builder.analyze()
  return violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  )
}

beforeAll(async () => {
  server = await startSketch({
    port: 6037,
    previewPort: 6047,
    fakeModelPort: 6051,
  })
  browser = await launchBrowser()
  built = await create('BUILD a coupon list')
}, 180000)

afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

beforeEach(async () => {
  await page?.context().close()
  // AxeBuilder needs a page from an explicit context.
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  })
  page = await context.newPage()
})

test('the start screen has no axe violations', async () => {
  await page.goto(server.origin)
  await page.getByTestId('session-search').waitFor()
  expect(await axeViolations()).toEqual([])
})

test('a built chat with its preview has no axe violations', async () => {
  await page.goto(`${server.origin}/c/${built.id}`)
  await page.locator('iframe').waitFor()
  expect(await axeViolations()).toEqual([])
})

test('the command palette and the settings menu have no axe violations', async () => {
  await page.goto(server.origin)
  await page.getByTestId('session-search').waitFor()
  await page.keyboard.press('ControlOrMeta+k')
  await page.getByTestId('command-palette').waitFor()
  expect(await axeViolations()).toEqual([])
  await page.keyboard.press('Escape')
  await page.getByTestId('command-palette').waitFor({ state: 'hidden' })
  await page.getByTestId('settings-menu-trigger').click()
  await page.getByTestId('settings-menu').waitFor()
  expect(await axeViolations('[data-testid="settings-menu"]')).toEqual([])
})

test('the metrics pages have no axe violations', async () => {
  await page.goto(`${server.origin}/metrics`)
  await page.locator('main').waitFor()
  expect(await axeViolations()).toEqual([])
  await page.goto(`${server.origin}/metrics/${built.id}`)
  await page.locator('main').waitFor()
  expect(await axeViolations()).toEqual([])
})
