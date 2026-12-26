import type { Browser, Page } from 'playwright'

import { mkdir, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { DEMOS_DIR, STATE_DIR } from '../../server/paths.ts'
import { chatId, launchBrowser, startSketch } from './server.ts'
import { previewOption } from './preview-options.ts'

const created = new Set<string>()
let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('response', async (response) => {
    if (
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname === '/api/sessions' &&
      response.status() === 201
    ) {
      created.add((await response.json()).id)
    }
  })
  await page.goto(server.origin)
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
  for (const id of created) {
    for (const path of [
      join(DEMOS_DIR, id),
      join(STATE_DIR, 'chats', id),
      join(STATE_DIR, 'snapshots', id),
      join(STATE_DIR, 'metrics', `${id}.json`),
    ]) {
      await rm(path, { recursive: true, force: true })
    }
  }
})
test('the effort select follows the chosen model', async () => {
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page.getByTestId('start-screen').waitFor()
  const effort = page.getByTestId('effort-picker')
  await page.getByTestId('model-picker').click()
  await page.getByRole('option', { name: 'Fake 1' }).click()
  await effort.click()
  const effortMenu = page.getByRole('menu', {
    name: 'میزان استدلال',
    exact: true,
  })
  await effortMenu.waitFor()
  await expect.poll(() => effortMenu.getByRole('menuitemradio').count()).toBe(2)
  expect(
    await effortMenu.getByRole('menuitemradio', { checked: true }).innerText(),
  ).toBe('کم')
  await page.keyboard.press('Escape')
  await page.getByTestId('model-picker').click()
  await page.getByRole('option', { name: 'Fake 2' }).click()
  await expect.poll(() => effort.count()).toBe(0)
  await page.getByTestId('model-picker').click()
  await page.getByRole('option', { name: 'Fake 1' }).click()
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page.getByTestId('start-screen').waitFor()
})
test('new session, BUILD, preview shows the coupons page', async () => {
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page.getByTestId('start-screen').waitFor()
  await page
    .getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
    .fill('BUILD a coupon list')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await expect
    .poll(async () => page.getByText('صفحهٔ کوپن‌ها ساخته شد.').count(), {
      timeout: 120000,
    })
    .toBeGreaterThan(0)
  await expect
    .poll(
      async () =>
        page
          .frameLocator('[data-testid="preview-frame"]')
          .getByText('کوپن‌ها')
          .count(),
      { timeout: 120000 },
    )
    .toBeGreaterThan(0)
  expect(
    await page.getByTestId('preview-frame').evaluate(async (element) => {
      const frame = element as HTMLIFrameElement
      return frame.getBoundingClientRect().width
    }),
  ).toBeLessThan(1440)
  const frame = page.frames().find((frame) => frame.url().includes('/demo/'))!
  expect(await frame.evaluate(() => window.innerWidth)).toBe(1440)
  await (await previewOption(page, 'menuitemcheckbox', 'اندازهٔ واقعی')).click()
  expect(await frame.evaluate(() => window.innerWidth)).toBe(1440)
  await (await previewOption(page, 'menuitemcheckbox', 'اندازهٔ واقعی')).click()
  await page.keyboard.press('Escape')
  await mkdir(STATE_DIR, { recursive: true })
  await page.screenshot({ path: join(STATE_DIR, 'sketch-final-shell.png') })
})
test('follow-up changes preview and restore returns turn one', async () => {
  await page
    .getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
    .fill('CHANGE the title')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await expect
    .poll(
      async () =>
        page
          .frameLocator('[data-testid="preview-frame"]')
          .getByText('کدهای تخفیف', { exact: true })
          .count(),
      {
        timeout: 120000,
      },
    )
    .toBeGreaterThan(0)
  await page
    .getByRole('button', { name: 'توقف' })
    .waitFor({ state: 'hidden', timeout: 120000 })
  // The runner may still be closing the turn when Stop hides (restore answers 'busy'): retry.
  const restored = page.getByText('به نسخهٔ نوبت ۱ برگشت.')
  await expect
    .poll(
      async () => {
        if (!(await restored.count()))
          await page
            .getByRole('button', { name: 'بازگردانی این نسخه' })
            .first()
            .click()
        return restored.count()
      },
      { timeout: 30000, interval: 1000 },
    )
    .toBeGreaterThan(0)
  await expect
    .poll(
      async () =>
        page
          .frameLocator('[data-testid="preview-frame"]')
          .getByText('کوپن‌ها')
          .count(),
      { timeout: 30000 },
    )
    .toBeGreaterThan(0)
  const src = await page.getByTestId('preview-frame').getAttribute('src')
  const id = new URL(src!).pathname.split('/')[2]!
  const disk = await readFile(join(DEMOS_DIR, id, 'files/routes.tsx'), 'utf8')
  expect(disk).toContain("title: 'کوپن‌ها'")
  expect(disk).not.toContain('کدهای تخفیف')
  await expect
    .poll(
      async () =>
        page
          .frameLocator('[data-testid="preview-frame"]')
          .getByText('کدهای تخفیف', { exact: true })
          .count(),
      {
        timeout: 30000,
      },
    )
    .toBe(0)
})
test('preview can be checked again', async () => {
  await (await previewOption(page, 'menuitem', 'بررسی دوباره')).click()
  const healthy = page.getByText('پیش‌نمایش سالم است', { exact: true })
  await expect.poll(() => healthy.isVisible(), { timeout: 120000 }).toBe(true)
})
test('approve marks the session', async () => {
  await page.getByRole('button', { name: 'تأیید', exact: true }).click()
  // The open panel rails the sidebar below 1600 px; expand it so the list row is rendered.
  const expand = page.getByRole('button', { name: 'باز کردن لیست' })
  if (await expand.count()) await expand.click()
  await expect
    .poll(async () => page.getByText('تأییدشده').count(), { timeout: 30000 })
    .toBeGreaterThanOrEqual(2)
})
test('layout is RTL', async () => {
  const chat = await page.getByRole('region', { name: 'گفتگو' }).boundingBox()
  const preview = await page
    .getByRole('region', { name: 'پیش‌نمایش' })
    .boundingBox()
  expect(chat!.x).toBeGreaterThan(preview!.x)
})
test('a turn sent with items shows its notes in the transcript', async () => {
  const id = chatId(page)
  const status = await page.evaluate(async (id) => {
    const ref = {
      id: 's1',
      file: 'example.tsx',
      line: 1,
      col: 1,
      component: 'Button',
      tag: 'button',
      label: 'دکمه «افزودن»',
      snapshotTurn: 1,
    }
    const response = await fetch(
      `/api/sessions/${encodeURIComponent(id)}/messages`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: '',
          items: [{ n: 1, note: 'این را بزرگ کن', selection: [ref] }],
        }),
      },
    )
    return response.status
  }, id)
  expect(status).toBe(202)
  const chat = page.getByRole('region', { name: 'گفتگو' })
  await chat.getByTestId('notes-chip').last().click({ timeout: 30000 })
  await chat
    .getByText('این را بزرگ کن')
    .filter({ visible: true })
    .first()
    .waitFor({ timeout: 30000 })
  expect(await chat.getByText('دکمه «افزودن»').count()).toBeGreaterThan(0)
  await page
    .getByRole('button', { name: 'توقف' })
    .waitFor({ state: 'hidden', timeout: 120000 })
})
test('ASK sends an answer to the agent', async () => {
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page.getByTestId('start-screen').waitFor()
  await page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…').fill('ASK')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  const option = page
    .locator('label')
    .filter({ has: page.getByText('الف', { exact: true }) })
  await option.waitFor({ state: 'visible', timeout: 120000 })
  await option.click()
  expect(
    await page.getByRole('radio', { name: 'الف', exact: true }).isChecked(),
  ).toBe(true)
  await page.getByRole('button', { name: 'ارسال پاسخ' }).click()
  await page
    .getByRole('button', { name: 'توقف' })
    .waitFor({ state: 'hidden', timeout: 120000 })
  await expect
    .poll(
      async () =>
        page.locator('.md').filter({ hasText: 'پاسخ:' }).textContent(),
      {
        timeout: 120000,
      },
    )
    .toContain('الف')
})
test('stop cancels a running turn and switching sessions restores transcript', async () => {
  await page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…').fill('SLOW')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await page.getByRole('button', { name: 'توقف' }).click()
  await page
    .getByRole('button', { name: 'توقف' })
    .waitFor({ state: 'hidden', timeout: 120000 })
  await page
    .getByTestId('turn-divider')
    .filter({ hasText: 'لغو شد' })
    .waitFor({ timeout: 30000 })
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page.getByTestId('start-screen').waitFor()
  await page
    .getByRole('button', { name: /BUILD a coupon list/ })
    .first()
    .click()
  await expect
    .poll(async () => page.getByText('صفحهٔ کوپن‌ها ساخته شد.').count(), {
      timeout: 30000,
    })
    .toBeGreaterThan(0)
})

test('a chat over the slot cap shows the waiting row', async () => {
  const limited = await startSketch({
    port: 6044,
    previewPort: 6045,
    fakeModelPort: 6054,
    env: { SKETCH_MAX_ACTIVE: '1' },
  })
  const a = await browser.newPage()
  const b = await browser.newPage()
  try {
    for (const tab of [a, b]) {
      await tab.goto(limited.origin)
      await tab.getByRole('button', { name: 'گفتگوی تازه' }).click()
    }
    await a.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…').fill('SLOW')
    await a.getByRole('button', { name: 'ارسال', exact: true }).click()
    await a.getByRole('button', { name: 'توقف' }).waitFor()
    await b.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…').fill('BUILD')
    await b.getByRole('button', { name: 'ارسال', exact: true }).click()
    await b.getByText('در انتظار نوبت اجرا').waitFor({ timeout: 30000 })
    await a.getByRole('button', { name: 'توقف' }).click()
    await expect
      .poll(() => b.getByText('در انتظار نوبت اجرا').isVisible(), {
        timeout: 120000,
      })
      .toBe(false)
  } finally {
    await a.close()
    await b.close()
    await limited.stop()
  }
}, 180000)
