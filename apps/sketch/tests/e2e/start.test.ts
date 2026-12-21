import type { Browser, Page } from 'playwright'

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
} from 'vitest'

import { chatId, launchBrowser, settle, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
const field = () => page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
const sessions = () =>
  page.request.get(server.origin + '/api/sessions').then((r) => r.json())
const creates = () => {
  const bodies: unknown[] = []
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/sessions'
    )
      bodies.push(request.postDataJSON())
  })
  return bodies
}

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
})
beforeEach(async () => {
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(5000)
})
afterEach(async () => {
  await page?.close()
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('opening start, new chat and choosing chips create no session', async () => {
  const requests = creates()
  await page.goto(server.origin)
  await page.getByTestId('start-screen').waitFor()
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await page.getByTestId('model-picker').click()
  await page.getByRole('menuitemradio', { name: 'Fake 2' }).click()
  expect(await page.getByTestId('effort-picker').count()).toBe(0)
  await page.getByTestId('model-picker').click()
  await page.getByRole('menuitemradio', { name: 'Fake 1' }).click()
  expect(await page.getByTestId('model-picker').innerText()).toContain('Fake 1')
  expect(await page.getByTestId('effort-picker').innerText()).toContain('کم')
  await settle(page)
  expect(requests).toEqual([])
  expect(await page.getByTestId('composer-send').isDisabled()).toBe(true)
})

test('one send creates exactly one session with the chosen values and navigates', async () => {
  const requests = creates()
  await page.goto(server.origin)
  await page.getByTestId('effort-picker').click()
  await page.getByRole('menuitemradio', { name: 'زیاد' }).click()
  const before = (await sessions()).length
  await field().fill('یک صفحه بساز')
  await field().press('Enter')
  await page.waitForURL('**/c/*')
  // The URL changes before the route transition commits.
  await page.getByRole('region', { name: 'گفتگو', exact: true }).waitFor()
  expect(requests).toEqual([{ model: 'fake-1', effort: 'high' }])
  expect((await sessions()).length).toBe(before + 1)
  expect(chatId(page)).toBeTruthy()
  expect(await field().inputValue()).toBe('')
  expect(
    await page.getByRole('region', { name: 'گفتگو', exact: true }).count(),
  ).toBe(1)
  expect(await page.locator('main').count()).toBe(1)
})

test('a file before typing creates one hidden draft, locks chips and is sent', async () => {
  const requests = creates()
  await page.goto(server.origin)
  await field().waitFor()
  const before = (await sessions()).length
  await page.locator('input[type=file]').setInputFiles({
    name: 'start-brief.md',
    mimeType: 'text/plain',
    buffer: Buffer.from('Build this page'),
  })
  await page
    .getByTestId('composer-tiles')
    .getByText('start-brief.md', { exact: true })
    .waitFor()
  expect(requests).toHaveLength(1)
  expect((await sessions()).length).toBe(before + 1)
  expect(new URL(page.url()).pathname).toBe('/')
  expect(await page.getByTestId('model-picker').isDisabled()).toBe(true)
  expect(await page.getByTestId('effort-picker').isDisabled()).toBe(true)
  const posted = page.waitForRequest(
    (r) => r.method() === 'POST' && r.url().endsWith('/messages'),
  )
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  const body = (await posted).postDataJSON()
  expect(body.text).toBe('')
  expect(body.attachments).toHaveLength(1)
  await page.waitForURL('**/c/*')
  expect(requests).toHaveLength(1)
})

test('create and send failures preserve the draft and retry the same session', async () => {
  const requests = creates()
  let failCreate = true
  let failSend = true
  await page.route('**/api/sessions', (route) =>
    route.request().method() === 'POST' && failCreate
      ? route.fulfill({ status: 500, body: 'unavailable' })
      : route.continue(),
  )
  await page.route('**/api/sessions/*/messages', (route) =>
    failSend
      ? route.fulfill({ status: 500, body: 'unavailable' })
      : route.continue(),
  )
  await page.goto(server.origin)
  await field().fill('این متن باقی بماند')
  await field().press('Enter')
  await page
    .getByRole('alert')
    .getByText('ساخت گفتگو انجام نشد. دوباره تلاش کنید.')
    .waitFor()
  expect(await field().inputValue()).toBe('این متن باقی بماند')
  failCreate = false
  await field().press('Enter')
  await page.getByRole('alert').getByText('ارسال پیام انجام نشد.').waitFor()
  expect(await field().inputValue()).toBe('این متن باقی بماند')
  expect(requests).toHaveLength(2)
  failSend = false
  await field().press('Enter')
  await page.waitForURL('**/c/*')
  expect(requests).toHaveLength(2)
})

test('new chat clears text and attachments without creating another draft', async () => {
  const requests = creates()
  await page.goto(server.origin)
  await field().fill('پیش‌نویس')
  await page.locator('input[type=file]').setInputFiles({
    name: 'abandoned.md',
    mimeType: 'text/plain',
    buffer: Buffer.from('Draft'),
  })
  await page.getByText('abandoned.md', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'گفتگوی تازه' }).click()
  await expect.poll(() => field().inputValue()).toBe('')
  expect(await page.getByTestId('composer-tiles').count()).toBe(0)
  expect(await page.getByTestId('model-picker').isEnabled()).toBe(true)
  expect(await field().evaluate((el) => document.activeElement === el)).toBe(
    true,
  )
  expect(requests).toHaveLength(1)
})

test('a missing chat shows the recovery action after a forced refresh', async () => {
  await page.goto(server.origin + '/c/missing-chat')
  await page.getByText('این گفتگو پیدا نشد.', { exact: true }).waitFor()
  await page
    .getByTestId('empty-state')
    .getByRole('button', { name: 'گفتگوی تازه' })
    .click()
  await page.getByTestId('start-screen').waitFor()
  expect(new URL(page.url()).pathname).toBe('/')
})

test('a running empty composer shows only stop until steering text is typed', async () => {
  await page.route('**/api/sessions/*/events', (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body:
        'event: chat\ndata: ' +
        JSON.stringify({
          type: 'turn_start',
          seq: 1,
          turn: 1,
          at: Date.now(),
        }) +
        '\n\n',
    }),
  )
  const session = await page.request
    .post(server.origin + '/api/sessions', { data: { model: 'fake-1' } })
    .then((r) => r.json())
  await page.goto(server.origin + '/c/' + session.id)
  await page.getByRole('button', { name: 'توقف', exact: true }).waitFor()
  expect(await page.getByTestId('composer-send').count()).toBe(0)
  expect(
    await page.getByRole('button', { name: 'توقف', exact: true }).count(),
  ).toBe(1)
  await field().fill('این را هم تغییر دهید')
  expect(await page.getByTestId('composer-send').isEnabled()).toBe(true)
  expect(
    await page.getByRole('button', { name: 'توقف', exact: true }).count(),
  ).toBe(1)
})
