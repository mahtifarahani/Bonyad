import type { AttachmentInfo } from '../../shared/protocol-inputs.ts'
import type { Browser, Page } from 'playwright'

import { once } from 'node:events'
import { readdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from 'vitest'
import * as XLSX from 'xlsx'

import { markAnnounced } from '../../server/inputs/attachments.ts'
import { chatDir } from '../../server/paths.ts'
import figmaImages from '../fixtures/figma/images.json'
import figmaNodes from '../fixtures/figma/nodes.json'
import { e2ePort } from './ports.ts'
import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
const chips = () => page.getByTestId('composer-tiles')
const input = () => page.locator('input[type=file]')
const composer = () =>
  page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')
const filesUrl = () => `${server.origin}/api/sessions/${id}/files`
const textFile = (name: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from('A brief'),
})

async function list(): Promise<AttachmentInfo[]> {
  const response = await fetch(filesUrl())
  expect(response.status).toBe(200)
  return response.json()
}
async function create(model = 'fake-1') {
  const response = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model }),
  })
  expect(response.status).toBe(201)
  id = (await response.json()).id
  await page.goto(`${server.origin}/?s=${id}`)
  await composer().waitFor()
}
async function upload(name: string, bytes: Uint8Array) {
  const body = new FormData()
  body.append('file', new File([new Uint8Array(bytes)], name))
  return fetch(filesUrl(), { method: 'POST', body })
}
async function png(width = 64, height = 64) {
  const data = await page.evaluate(
    ({ width, height }) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')!
      context.fillStyle = '#245678'
      context.fillRect(0, 0, width, height)
      return canvas.toDataURL('image/png').split(',')[1]
    },
    { width, height },
  )
  return Buffer.from(data, 'base64')
}
async function transfer(
  event: 'drop' | 'paste',
  name: string,
  bytes: Uint8Array,
  type: string,
) {
  await page.evaluate(
    ({ event, name, bytes, type }) => {
      const data = new DataTransfer()
      data.items.add(new File([new Uint8Array(bytes)], name, { type }))
      if (event === 'paste') {
        document.querySelector('textarea')!.dispatchEvent(
          new ClipboardEvent('paste', {
            clipboardData: data,
            bubbles: true,
            cancelable: true,
          }),
        )
      } else {
        const region = document.querySelector('section[aria-label="گفتگو"]')!
        region.dispatchEvent(
          new DragEvent('dragenter', { dataTransfer: data, bubbles: true }),
        )
        region.dispatchEvent(
          new DragEvent('drop', {
            dataTransfer: data,
            bubbles: true,
            cancelable: true,
          }),
        )
      }
    },
    { event, name, bytes: [...bytes], type },
  )
}

beforeAll(async () => {
  server = await startSketch({
    port: 6046,
    previewPort: 6048,
    fakeModelPort: 6049,
    env: { FIGMA_TOKEN: '', FIGMA_API_URL: '' },
  })
  browser = await launchBrowser()
})
beforeEach(async () => {
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(5000)
  await create()
})
afterEach(async () => {
  await page?.close()
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('paperclip, drop and paste each add a chip; remove deletes; reload keeps', async () => {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'پیوست فایل', exact: true }).click(),
  ])
  await chooser.setFiles([textFile('شرح نیاز.md'), textFile('second.txt')])
  await expect
    .poll(() => chips().getByText('شرح نیاز.md', { exact: true }).count())
    .toBe(1)
  await expect
    .poll(() => chips().getByText('second.txt', { exact: true }).count())
    .toBe(1)
  await transfer(
    'drop',
    'dropped.csv',
    Buffer.from('name,count\none,1'),
    'text/csv',
  )
  await expect
    .poll(() => chips().getByText('dropped.csv', { exact: true }).count())
    .toBe(1)
  await transfer('paste', 'pasted.png', await png(), 'image/png')
  await expect
    .poll(() => chips().getByText('pasted.png', { exact: true }).count())
    .toBe(1)
  const entries = await list()
  const removed = entries.find((a) => a.name === 'dropped.csv')!
  await chips()
    .getByRole('listitem')
    .filter({ hasText: 'dropped.csv' })
    .getByRole('button', { name: 'حذف' })
    .click()
  await expect.poll(async () => (await list()).length).toBe(3)
  expect(await readdir(join(chatDir(id), 'files'))).not.toContain(
    `${removed.id}-dropped.csv`,
  )
  await page.reload()
  await expect.poll(() => chips().getByRole('listitem').count()).toBe(3)
  expect(await page.locator('main').getAttribute('dir')).toBe('rtl')
  expect(await input().getAttribute('accept')).toBe(
    '.yaml,.yml,.json,.png,.jpg,.jpeg,.webp,.csv,.xlsx,.md,.txt,.pdf',
  )
  expect(await input().getAttribute('multiple')).not.toBeNull()
})

test('an unsupported file shows the Persian error on its chip', async () => {
  await input().setInputFiles(textFile('bad.exe'))
  await chips()
    .getByText('این نوع فایل پشتیبانی نمی‌شود.')
    .filter({ visible: true })
    .waitFor()
  expect(await list()).toEqual([])
  await chips().getByRole('button', { name: 'حذف' }).click()
  await expect.poll(() => chips().count()).toBe(0)
})

test('an image on a non-vision chat is refused', async () => {
  await create('fake-2')
  await input().setInputFiles({
    name: 'screen.png',
    mimeType: 'image/png',
    buffer: await png(),
  })
  await chips()
    .getByText('مدل این گفتگو تصویر را نمی‌بیند؛ تصویر اضافه نشد.')
    .filter({ visible: true })
    .waitFor()
  expect(await list()).toEqual([])
})

test('a 4000 px image is stored at 2000 px on its long edge', async () => {
  await input().setInputFiles({
    name: 'large.photo.png',
    mimeType: 'image/png',
    buffer: await png(4000, 1000),
  })
  await expect.poll(async () => (await list()).length).toBe(1)
  const [entry] = await list()
  expect(entry.name).toBe('large.photo.png')
  const stored = await readFile(
    join(chatDir(id), 'files', `${entry.id}-large.photo.png`),
  )
  expect(stored.subarray(1, 4).toString()).toBe('PNG')
  expect([stored.readUInt32BE(16), stored.readUInt32BE(20)]).toEqual([
    2000, 500,
  ])
})

test('a pending attachment is sent with a message during a running turn', async () => {
  await composer().fill('SLOW')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await page.getByRole('button', { name: 'توقف', exact: true }).waitFor()
  await input().setInputFiles(textFile('pending.txt'))
  await expect
    .poll(() => chips().getByText('pending.txt', { exact: true }).count())
    .toBe(1)
  await composer().fill('Please keep working')
  const sending = page.waitForRequest(
    (request) =>
      request.method() === 'POST' && request.url().endsWith('/messages'),
  )
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  const request = await sending
  const [pending] = await list()
  expect(request.postDataJSON()).toEqual({
    text: 'Please keep working',
    attachments: [pending.id],
  })
  expect((await request.response())?.status()).toBe(202)
  await page
    .getByText('پیام به کار در جریان اضافه شد', { exact: true })
    .waitFor()
  await fetch(`${server.origin}/api/sessions/${id}/cancel`, { method: 'POST' })
})

test('ending a turn refreshes announcement state before the next send', async () => {
  await composer().fill('SLOW')
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await page.getByRole('button', { name: 'توقف', exact: true }).waitFor()
  await input().setInputFiles(textFile('announced.txt'))
  await expect
    .poll(() => chips().getByText('announced.txt', { exact: true }).count())
    .toBe(1)
  const [attachment] = await list()
  // Task 2.6 owns the after-turn hook; seed its persisted result at that seam.
  markAnnounced(id, [attachment.id], 1)
  const refreshed = page.waitForResponse(
    (response) =>
      response.url() === filesUrl() && response.request().method() === 'GET',
  )
  await fetch(`${server.origin}/api/sessions/${id}/cancel`, { method: 'POST' })
  await refreshed
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden' })
  await composer().fill('Continue')
  const sending = page.waitForRequest(
    (request) =>
      request.method() === 'POST' && request.url().endsWith('/messages'),
  )
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  const request = await sending
  expect(request.postDataJSON()).toEqual({ text: 'Continue' })
  expect((await request.response())?.status()).toBe(202)
})

test('unknown session is 404 on every files route', async () => {
  const url = `${server.origin}/api/sessions/missing-chat/files`
  for (const [path, method] of [
    [url, 'GET'],
    [url, 'POST'],
    [`${url}/figma`, 'POST'],
    [`${url}/abc`, 'DELETE'],
    [`${url}/bad%2Fid`, 'DELETE'],
  ]) {
    expect((await fetch(path, { method })).status).toBe(404)
  }
})

test('uploads prepare readable files and report size, type and read errors', async () => {
  const text = await upload('brief.txt', Buffer.from('A real brief'))
  expect(text.status).toBe(201)
  const entry: AttachmentInfo = await text.json()
  expect(entry).toMatchObject({
    name: 'brief.txt',
    kind: 'text',
    announcedTurn: null,
  })
  expect(
    await readFile(join(chatDir(id), 'prepared', `${entry.id}.txt`), 'utf8'),
  ).toBe('A real brief')
  const csv = await upload('table.csv', Buffer.from('name,count\none,1'))
  expect(csv.status).toBe(201)
  expect(
    await readFile(
      join(chatDir(id), 'prepared', `${(await csv.json()).id}.txt`),
      'utf8',
    ),
  ).toContain('one,1')
  for (const [name, bytes, status, error] of [
    ['huge.txt', new Uint8Array(10 * 1024 * 1024 + 1), 413, 'too_large'],
    ['bad.exe', Buffer.from('no'), 415, 'unsupported'],
    ['broken.pdf', Buffer.from('%PDF-not a pdf'), 422, 'unreadable'],
  ] as const) {
    const response = await upload(name, bytes)
    expect(response.status).toBe(status)
    expect(await response.json()).toMatchObject({
      error,
      message: expect.any(String),
    })
  }
  expect((await list()).length).toBe(2)
})

test('invalid attachment ids are rejected before paths are used', async () => {
  expect(
    (await fetch(`${filesUrl()}/bad%2Fid`, { method: 'DELETE' })).status,
  ).toBe(400)
  expect(
    (await fetch(`${filesUrl()}/missing`, { method: 'DELETE' })).status,
  ).toBe(404)
  expect(
    (await fetch(filesUrl(), { method: 'POST', body: new FormData() })).status,
  ).toBe(400)
})

test('the sent attachment label is its original name', async () => {
  const response = await upload('شرح کار.txt', Buffer.from('A real brief'))
  expect(response.status).toBe(201)
  await page.reload()
  await expect
    .poll(() => chips().getByText('شرح کار.txt', { exact: true }).count())
    .toBe(1)
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await page
    .getByTestId('message-tiles')
    .getByText('شرح کار.txt', { exact: true })
    .waitFor()
  const events = (await readFile(join(chatDir(id), 'events.ndjson'), 'utf8'))
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
  expect(events.find((event) => event.type === 'user').attachments).toEqual([
    { id: (await list())[0].id, name: 'شرح کار.txt' },
  ])
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 30000 })
})

test('swagger, xlsx and screenshot drops and image paste survive reload in RTL', async () => {
  await transfer(
    'drop',
    'api.yaml',
    Buffer.from(
      'openapi: 3.0.0\ninfo:\n  title: Example\n  version: 1.0.0\npaths: {}',
    ),
    'application/yaml',
  )
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.aoa_to_sheet([
      ['name', 'count'],
      ['one', 1],
    ]),
    'Items',
  )
  await transfer(
    'drop',
    'items.xlsx',
    XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  await transfer('drop', 'screenshot.png', await png(800, 600), 'image/png')
  await transfer('paste', 'clipboard.png', await png(), 'image/png')
  await expect.poll(() => chips().getByRole('listitem').count()).toBe(4)
  expect((await list()).map((a) => a.kind)).toEqual([
    'swagger',
    'table',
    'image',
    'image',
  ])
  await page.reload()
  await expect.poll(() => chips().getByRole('listitem').count()).toBe(4)
  const chat = await page.getByRole('region', { name: 'گفتگو' }).boundingBox()
  const preview = await page
    .getByRole('region', { name: 'پیش‌نمایش' })
    .boundingBox()
  expect(chat!.x).toBeGreaterThan(preview!.x)
})

test('the next turn announces an attachment and the agent reads it', async () => {
  const text = 'Prepared attachment contents for the model'
  const response = await upload('brief.txt', Buffer.from(text))
  expect(response.status).toBe(201)
  const attachment: AttachmentInfo = await response.json()
  await page.reload()
  await expect
    .poll(() => chips().getByText('brief.txt', { exact: true }).count())
    .toBe(1)
  const start = server.fake.requests.length
  await composer().fill(`INP_READ ${attachment.id}`)
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await page
    .getByText(`Read attachment: ${text}`, { exact: true })
    .waitFor({ timeout: 30000 })
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden' })
  const requests = () =>
    server.fake.requests.slice(start) as {
      body: { tools?: unknown; messages: { role: string; content: unknown }[] }
    }[]
  const promptOf = (request: ReturnType<typeof requests>[number]) =>
    JSON.stringify(
      request.body.messages.findLast((m) => m.role === 'user')?.content,
    )
  const first = requests().find((r) => r.body.tools)!
  expect(promptOf(first)).toContain('[attachments in this chat]')
  expect(promptOf(first)).toContain('[new attachments]')
  expect(promptOf(first)).toContain(`${attachment.id}.txt`)
  expect(JSON.stringify(requests())).toContain(text)
  await expect.poll(async () => (await list())[0].announcedTurn).toBe(1)
  const next = server.fake.requests.length
  await composer().fill('INP_READ ' + attachment.id)
  await page.getByRole('button', { name: 'ارسال', exact: true }).click()
  await expect
    .poll(
      () =>
        server.fake.requests
          .slice(next)
          .some((r) => !!(r as ReturnType<typeof requests>[number]).body.tools),
      { timeout: 30000 },
    )
    .toBe(true)
  const following = (
    server.fake.requests.slice(next) as ReturnType<typeof requests>
  ).find((r) => r.body.tools)!
  expect(promptOf(following)).toContain('[attachments in this chat]')
  expect(promptOf(following)).not.toContain('[new attachments]')
  await expect.poll(async () => (await list())[0].announcedTurn).toBe(1)
  await page
    .getByRole('button', { name: 'توقف', exact: true })
    .waitFor({ state: 'hidden', timeout: 30000 })
})

test('swagger uploads prepare an index and schema fields; parse failures leave no attachment', async () => {
  for (const name of ['openapi3.yaml', 'swagger2.json']) {
    const response = await upload(
      name,
      await readFile(`tests/fixtures/specs/${name}`),
    )
    expect(response.status).toBe(201)
    const a: AttachmentInfo = await response.json()
    expect(
      await readFile(
        join(chatDir(id), 'prepared', `${a.id}.index.txt`),
        'utf8',
      ),
    ).toContain('listVouchers GET /vouchers')
    expect(
      JSON.parse(
        await readFile(
          join(chatDir(id), 'prepared', `${a.id}.fields.json`),
          'utf8',
        ),
      ),
    ).toEqual(['discountAmount', 'related'])
  }
  const aliasSpec = {
    openapi: '3.0.0',
    info: { title: 'Aliases', version: '1' },
    paths: {},
    definitions: { Legacy: { properties: { legacy: { type: 'string' } } } },
    components: {
      schemas: {
        Alias: { $ref: '#/x-target' },
        Circular: { $ref: '#/components/schemas/Circular' },
      },
    },
    'x-target': { properties: { targetField: { type: 'string' } } },
  }
  const aliasResponse = await upload(
    'aliases.json',
    Buffer.from(JSON.stringify(aliasSpec)),
  )
  expect(aliasResponse.status).toBe(201)
  const alias: AttachmentInfo = await aliasResponse.json()
  expect(
    JSON.parse(
      await readFile(
        join(chatDir(id), 'prepared', `${alias.id}.fields.json`),
        'utf8',
      ),
    ),
  ).toEqual(['legacy', 'targetField'])
  const bad = await upload(
    'broken.yaml',
    Buffer.from('openapi: 3.0.0\ninfo: [broken'),
  )
  expect(bad.status).toBe(422)
  expect(await bad.json()).toEqual({
    error: 'unreadable',
    message: 'فایل سواگر خوانده نشد.',
  })
  expect(await list()).toHaveLength(3)
  expect(await readdir(join(chatDir(id), 'files'))).toHaveLength(3)
  expect(await readdir(join(chatDir(id), 'prepared'))).toHaveLength(6)
})

async function pasteLink(url: string) {
  return page.evaluate((url) => {
    const data = new DataTransfer()
    data.setData('text/plain', url)
    return !document.querySelector('textarea')!.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    )
  }, url)
}

const frameUrl = 'https://www.figma.com/design/File123/Admin?node-id=1-2'
const notFrame =
  'لینک یک فریم را بفرستید: در فیگما روی فریم راست‌کلیک کنید و Copy link to selection را بزنید.'

test('pasting a figma link without a token shows the Persian error chip', async () => {
  expect(await pasteLink(`  ${frameUrl}  `)).toBe(true)
  await chips()
    .getByText('توکن فیگما تنظیم نشده است.')
    .filter({ visible: true })
    .waitFor()
  expect(await list()).toEqual([])
  expect(await composer().inputValue()).toBe('')
})

test('invalid figma input is rejected before any attachment is stored', async () => {
  const response = await fetch(`${filesUrl()}/figma`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'https://figma.com/design/File123/Admin' }),
  })
  expect(response.status).toBe(422)
  expect(await response.json()).toEqual({
    error: 'not_frame',
    message: notFrame,
  })
  expect(await list()).toEqual([])
  expect(await pasteLink('ordinary text')).toBe(false)
})

describe('Figma attachments with a fake API', () => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
    'base64',
  )
  const calls: string[] = []
  const fakeFigma = createServer((req, res) => {
    const url = new URL(req.url!, 'http://localhost')
    calls.push(url.pathname)
    if (url.pathname === '/render.png') {
      res.writeHead(200, { 'content-type': 'image/png' }).end(png)
    } else if (url.pathname.includes('/Forbidden/')) {
      res.writeHead(403).end()
    } else if (url.pathname.startsWith('/v1/images/')) {
      // Downloads share the API origin so the configured fetch rewrite stays local.
      res.setHeader('content-type', 'application/json')
      res.end(
        JSON.stringify({
          ...figmaImages,
          images: { '1:2': 'https://api.figma.com/render.png' },
        }),
      )
    } else {
      const nodes =
        url.searchParams.get('ids') === '0:1'
          ? {
              nodes: {
                '0:1': {
                  document: {
                    type: 'CANVAS',
                    children: [figmaNodes.nodes['1:2'].document],
                  },
                },
              },
            }
          : figmaNodes
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify(nodes))
    }
  })
  beforeAll(async () => {
    await server.stop()
    fakeFigma.listen(e2ePort(6050), '127.0.0.1')
    await once(fakeFigma, 'listening')
    server = await startSketch({
      port: 6046,
      previewPort: 6048,
      fakeModelPort: 6049,
      env: {
        FIGMA_TOKEN: 'fake-figma-token',
        FIGMA_API_URL: `http://127.0.0.1:${e2ePort(6050)}`,
      },
    })
  })
  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      fakeFigma.close((error) => (error ? reject(error) : resolve())),
    )
  })

  test("with a fake Figma (fixture responses) the chip appears and the next turn's prompt announces the frame", async () => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/files/figma', async (route) => {
      await gate
      await route.continue()
    })
    expect(await pasteLink(frameUrl)).toBe(true)
    try {
      await chips()
        .getByText('در حال دریافت از فیگما…')
        .filter({ visible: true })
        .waitFor()
    } finally {
      release()
    }
    await chips()
      .getByText('مدیریت سفارش‌ها.png', { exact: true })
      .filter({ visible: true })
      .waitFor()
    const [attachment] = await list()
    expect(attachment).toMatchObject({
      kind: 'figma',
      name: 'مدیریت سفارش‌ها.png',
      figmaUrl: frameUrl,
      announcedTurn: null,
    })
    expect(
      await readFile(
        join(chatDir(id), 'prepared', `${attachment.id}.txt`),
        'utf8',
      ),
    ).toContain('لیست سفارش‌ها')
    expect(
      await readFile(
        join(chatDir(id), 'files', `${attachment.id}-مدیریت_سفارش_ها.png`),
      ),
    ).toEqual(png)
    await page.reload()
    await chips()
      .getByText('مدیریت سفارش‌ها.png', { exact: true })
      .filter({ visible: true })
      .waitFor()
    const start = server.fake.requests.length
    await composer().fill(`INP_READ ${attachment.id}`)
    await page.getByRole('button', { name: 'ارسال', exact: true }).click()
    await page
      .getByText(/Read attachment:.*مدیریت سفارش‌ها/)
      .waitFor({ timeout: 30000 })
    await page
      .getByRole('button', { name: 'توقف', exact: true })
      .waitFor({ state: 'hidden', timeout: 30000 })
    const requests = server.fake.requests.slice(start) as {
      body: { tools?: unknown; messages: { role: string; content: unknown }[] }
    }[]
    const first = requests.find((r) => r.body.tools)!
    const prompt = JSON.stringify(
      first.body.messages.findLast((m) => m.role === 'user')?.content,
    )
    expect(prompt).toContain(
      `Figma frame «مدیریت سفارش‌ها» (id ${attachment.id}): call mcp__sketch__read_attachment`,
    )
    expect(prompt).toContain(
      'Designers build right-to-left frames with left-to-right auto-layout: the first child of a horizontal group is the left (end) side in this panel.',
    )
    expect(prompt).toContain(
      "It gives content and layout only; the look follows the panel's rules. List differences in your summary.",
    )
    expect(JSON.stringify(requests).includes(png.toString('base64'))).toBe(true)
    await expect
      .poll(() =>
        chips().getByText('مدیریت سفارش‌ها.png', { exact: true }).count(),
      )
      .toBe(0)
    await fetch(`${filesUrl()}/${attachment.id}`, { method: 'DELETE' })
    await expect.poll(async () => (await list()).length).toBe(0)
    expect(await readdir(join(chatDir(id), 'prepared'))).toEqual([])
  })

  test('a page-link paste shows the not_frame message and stores nothing', async () => {
    await pasteLink(frameUrl.replace('1-2', '0-1'))
    await chips()
      .getByText(notFrame + ' فریم‌های این صفحه: مدیریت سفارش‌ها')
      .filter({ visible: true })
      .waitFor()
    expect(await list()).toEqual([])
    expect(await readdir(chatDir(id))).not.toContain('prepared')
  })

  test('a forbidden Figma frame shows the Persian error and stores nothing', async () => {
    await pasteLink(frameUrl.replace('File123', 'Forbidden'))
    await chips()
      .getByText('به این فایل فیگما دسترسی نداریم.')
      .filter({ visible: true })
      .waitFor()
    expect(await list()).toEqual([])
    expect(await readdir(chatDir(id))).not.toContain('files')
  })

  test('a non-vision chat stores only the outline and the reader explains the missing PNG', async () => {
    await create('fake-2')
    const start = calls.length
    await pasteLink(frameUrl)
    await chips()
      .getByText('مدیریت سفارش‌ها.png', { exact: true })
      .filter({ visible: true })
      .waitFor()
    const [attachment] = await list()
    expect(
      calls
        .slice(start)
        .some((path) => path.includes('/images/') || path === '/render.png'),
    ).toBe(false)
    expect(await readdir(chatDir(id))).not.toContain('files')
    await composer().fill(`INP_READ ${attachment.id}`)
    await page.getByRole('button', { name: 'ارسال', exact: true }).click()
    await page
      .getByText(
        /PNG was not fetched because this chat's model cannot see images/,
      )
      .waitFor({ timeout: 30000 })
    await page
      .getByRole('button', { name: 'توقف', exact: true })
      .waitFor({ state: 'hidden', timeout: 30000 })
  })
})

test('one send carries a selection, an attachment and the message in that order', async () => {
  const uploaded = await upload('brief.txt', Buffer.from('Merged brief'))
  expect(uploaded.status).toBe(201)
  const attachment: AttachmentInfo = await uploaded.json()
  const start = server.fake.requests.length
  const message = 'MERGED_SEND keep the header blue'
  const sent = await fetch(`${server.origin}/api/sessions/${id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      text: message,
      attachments: [attachment.id],
      items: [
        {
          n: 1,
          note: 'بزرگ‌تر',
          selection: [
            {
              id: 's',
              file: 'example.tsx',
              line: 2,
              col: 3,
              component: 'Button',
              tag: 'button',
              label: 'دکمه «افزودن»',
              snapshotTurn: 1,
            },
          ],
        },
      ],
    }),
  })
  expect(sent.status).toBe(202)
  await expect
    .poll(
      () =>
        server.fake.requests
          .slice(start)
          .some((r) => !!(r as { body: { tools?: unknown } }).body.tools),
      {
        timeout: 30000,
      },
    )
    .toBe(true)
  const request = server.fake.requests
    .slice(start)
    .find((r) => (r as { body: { tools?: unknown } }).body.tools) as {
    body: { messages: { role: string; content: unknown }[] }
  }
  const content = request.body.messages.findLast(
    (m) => m.role === 'user',
  )!.content
  const text = typeof content === 'string' ? content : JSON.stringify(content)
  const positions = [
    '[selection]',
    '[attachments in this chat]',
    '[new attachments]',
    message,
  ].map((marker) => text.indexOf(marker))
  expect(positions.every((p) => p >= 0)).toBe(true)
  expect(positions[0]).toBeLessThan(positions[2])
  expect(positions[2]).toBeLessThan(positions[3])
  expect(positions[1]).toBeLessThan(positions[3])
})
