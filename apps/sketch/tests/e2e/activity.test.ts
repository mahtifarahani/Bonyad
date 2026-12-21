import type { ChatEventBody } from '../../shared/protocol.ts'
import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { waitForTurnEnd } from './events.ts'
import { launchBrowser, settle, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const feed = () => page.getByTestId('activity-feed')
const items = () => feed().getByTestId('activity-item')

async function post(path: string, body: unknown) {
  const response = await fetch(`${server.origin}/api/sessions${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return response
}
async function openChat() {
  id = (await (await post('', {})).json()).id
  await page.goto(`${server.origin}/c/${id}`)
  await page.getByRole('tab', { name: 'فعالیت', exact: true }).click()
  await feed().waitFor()
}
async function send(text: string) {
  expect((await post(`/${id}/messages`, { text })).status).toBe(202)
}
async function ended(turn: number) {
  await waitForTurnEnd(id, turn)
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 120000 })
  await settle(page)
}

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('an empty chat has the activity empty state and no steps', async () => {
  await openChat()
  expect(
    await feed()
      .getByText('هنوز فعالیتی ثبت نشده است.', { exact: true })
      .count(),
  ).toBe(1)
  expect(
    await feed()
      .getByText('گام‌های کار در هر نوبت اینجا می‌آیند.', { exact: true })
      .count(),
  ).toBe(1)
  expect(await items().count()).toBe(0)
})

test('BUILD streams one running tool, then shows Persian durations without transcript prose', async () => {
  await send('BUILD a coupon list')
  await expect
    .poll(() => items().locator('[data-slot="spinner"]').count(), {
      timeout: 120000,
      interval: 20,
    })
    .toBe(1)
  expect(await items().count()).toBeGreaterThan(0)
  expect(
    await feed()
      .getByRole('button', { name: 'نوبت ۱ در حال کار', exact: true })
      .count(),
  ).toBe(1)
  const running = items().filter({ has: page.locator('[data-slot="spinner"]') })
  expect(await running.locator('[data-slot="trace-description"]').count()).toBe(
    0,
  )
  await ended(1)
  expect(await items().locator('[data-slot="spinner"]').count()).toBe(0)
  expect(
    await items().locator('bdi[dir="auto"] code[dir="ltr"]').count(),
  ).toBeGreaterThan(0)
  expect(
    await items().locator('[data-slot="trace-description"]').count(),
  ).toBeGreaterThan(0)
  expect(
    await items().locator('[data-slot="trace-description"]').allTextContents(),
  ).toEqual(expect.arrayContaining([expect.stringMatching(/[۰-۹]+.*ث/)]))
  expect(
    await feed().getByText('صفحهٔ کوپن‌ها ساخته شد.', { exact: true }).count(),
  ).toBe(0)
  expect(
    await page.getByText('صفحهٔ کوپن‌ها ساخته شد.', { exact: true }).count(),
  ).toBe(1)
})

test('the latest turn opens, older turns close, and a real tool rejection is marked unsuccessful', async () => {
  // ESCAPE asks Write to leave the chat sandbox; FAIL instead fails the model request, not a tool.
  await send('ESCAPE')
  await ended(2)
  const first = feed().getByRole('button', { name: /^نوبت ۱ [۰-۹٬]+ گام$/ })
  const second = feed().getByRole('button', {
    name: 'نوبت ۲ ۱ گام',
    exact: true,
  })
  expect(await first.getAttribute('aria-expanded')).toBe('false')
  expect(await second.getAttribute('aria-expanded')).toBe('true')
  expect(await items().getByText('ناموفق', { exact: true }).count()).toBe(1)
  expect(
    await items()
      .locator('[data-status="error"] > [data-slot="trace-icon"]')
      .count(),
  ).toBe(1)
  await first.click()
  expect(await first.getAttribute('aria-expanded')).toBe('true')
  await page.reload()
  await page.getByRole('tab', { name: 'فعالیت', exact: true }).click()
  expect(
    await feed()
      .getByRole('button', { name: /^نوبت ۱ [۰-۹٬]+ گام$/ })
      .getAttribute('aria-expanded'),
  ).toBe('false')
  expect(
    await feed()
      .getByRole('button', { name: 'نوبت ۲ ۱ گام', exact: true })
      .getAttribute('aria-expanded'),
  ).toBe('true')
})

test('question states and the turn error are concise; non-step entries never enter the feed', async () => {
  id = (await (await post('', {})).json()).id
  const events: ChatEventBody[] = [
    { type: 'turn_start', turn: 1, model: 'fake-1' },
    { type: 'waiting', turn: 1 },
    { type: 'text', turn: 1, delta: 'Transcript answer only' },
    { type: 'reasoning', turn: 1, delta: 'Transcript reasoning only' },
    {
      type: 'manual_edit',
      turn: 1,
      file: 'example.tsx',
      oldText: 'Old',
      newText: 'New',
    },
    { type: 'approved' },
    {
      type: 'tool_start',
      turn: 1,
      callId: 'read-1',
      name: 'Read',
      label: 'pages/example.tsx',
    },
    {
      type: 'tool_end',
      turn: 1,
      callId: 'read-1',
      name: 'Read',
      isError: false,
      content: '',
      durationMs: 1200,
    },
    {
      type: 'question',
      turn: 1,
      qid: 'pending',
      questions: [{ question: 'Pending question', options: [{ label: 'A' }] }],
    },
    {
      type: 'question',
      turn: 1,
      qid: 'answered',
      questions: [{ question: 'Answered question', options: [{ label: 'A' }] }],
    },
    { type: 'question_resolved', qid: 'answered', answers: {} },
    {
      type: 'tool_start',
      turn: 1,
      callId: 'check-1',
      name: 'check_preview',
      label: 'mcp__sketch__check_preview',
    },
    {
      type: 'turn_end',
      turn: 1,
      stopReason: 'error',
      previewOk: null,
      error: 'Transcript error only',
    },
  ]
  const url = `**/api/sessions/${id}/events`
  await page.route(url, (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: events
        .map(
          (event, i) =>
            `event: chat\ndata: ${JSON.stringify({ ...event, seq: i + 1, at: Date.now() })}\n\n`,
        )
        .join(''),
    }),
  )
  await page.goto(`${server.origin}/c/${id}`)
  await page.getByRole('tab', { name: 'فعالیت', exact: true }).click()
  await expect.poll(() => items().count()).toBe(4)
  expect(
    await feed()
      .getByText('mcp__sketch__check_preview', { exact: true })
      .count(),
  ).toBe(0)
  expect(
    await feed().getByText('بررسی پیش‌نمایش', { exact: true }).count(),
  ).toBe(1)
  expect(await feed().getByText('منتظر پاسخ', { exact: true }).count()).toBe(1)
  expect(await feed().getByText('پاسخ داده شد', { exact: true }).count()).toBe(
    1,
  )
  expect(
    await feed().getByText('کار با خطا متوقف شد.', { exact: true }).count(),
  ).toBe(1)
  expect(await feed().getByText('۱٫۲ ث', { exact: true }).count()).toBe(1)
  expect(
    await feed()
      .getByText(
        /Transcript|Pending question|Answered question|Old|New|تأیید شد/,
      )
      .count(),
  ).toBe(0)
  await page.unroute(url)
})

test('live rows follow the bottom within 40 pixels but preserve a reader scrolled further away', async () => {
  await page.addInitScript(() => {
    const NativeSource = window.EventSource
    window.EventSource = class extends NativeSource {
      constructor(url: string | URL, options?: EventSourceInit) {
        super(url, options)
        ;(window as Window & { activitySource?: EventSource }).activitySource =
          this
      }
    }
  })
  await openChat()
  let seq = 100
  async function emit(events: ChatEventBody[]) {
    await page.evaluate(
      (events) => {
        const source = (window as Window & { activitySource?: EventSource })
          .activitySource!
        for (const event of events)
          source.dispatchEvent(
            new MessageEvent('chat', { data: JSON.stringify(event) }),
          )
      },
      events.map((event) => ({ ...event, seq: ++seq, at: Date.now() })),
    )
  }
  const step = (n: number): ChatEventBody[] => [
    {
      type: 'tool_start',
      turn: 1,
      callId: `read-${n}`,
      name: 'Read',
      label: `pages/section-${n}.tsx`,
    },
    {
      type: 'tool_end',
      turn: 1,
      callId: `read-${n}`,
      name: 'Read',
      content: '',
      isError: false,
      durationMs: 1000,
    },
  ]
  await emit([
    { type: 'turn_start', turn: 1, model: 'fake-1' },
    ...Array.from({ length: 60 }, (_, n) => step(n)).flat(),
  ])
  await expect.poll(() => items().count()).toBe(60)
  await settle(page)
  const viewport = feed().locator('[data-slot="scroll-area-viewport"]')
  const gap = () =>
    viewport.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)
  await expect.poll(gap).toBeLessThanOrEqual(1)
  await viewport.evaluate((el) => {
    el.scrollTop = el.scrollHeight - el.clientHeight - 30
    el.dispatchEvent(new Event('scroll'))
  })
  await emit(step(60))
  await settle(page)
  await expect.poll(gap).toBeLessThanOrEqual(1)
  await viewport.evaluate((el) => {
    el.scrollTop = el.scrollHeight - el.clientHeight - 100
    el.dispatchEvent(new Event('scroll'))
  })
  const top = await viewport.evaluate((el) => el.scrollTop)
  await emit(step(61))
  await settle(page)
  expect(await viewport.evaluate((el) => el.scrollTop)).toBeCloseTo(top, 0)
  expect(await gap()).toBeGreaterThan(100)
  await emit([
    { type: 'turn_end', turn: 1, stopReason: 'end_turn', previewOk: null },
  ])
})
