import type { SelectionRef } from '../../shared/protocol.ts'
import type { Browser, Page } from 'playwright'

import { cp, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { APP_ROOT, demoDir, snapshotDir } from '../../server/paths.ts'
import { readEvents, waitForTurnEnd } from './events.ts'
import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
let id: string
let ref: SelectionRef
const frame = () => page.frameLocator('[data-testid="preview-frame"]')
const chips = () => page.locator('li[data-kind="item"]')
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
  if ((await button.getAttribute('aria-pressed')) !== 'true')
    await button.click()
}
async function edit(locator: ReturnType<Page['locator']>, text: string) {
  await select()
  await locator.dblclick()
  const input = frame().locator('[contenteditable="plaintext-only"]')
  await input.fill(text)
  await input.press('Enter')
}

beforeAll(async () => {
  server = await startSketch({
    port: 6035,
    previewPort: 6036,
    fakeModelPort: 6038,
  })
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1600, height: 1100 } })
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
  // Keep BUILD's title source (files/routes.tsx) and mock API, and add the two-tab selection
  // fixture for route/query comparisons.
  for (const dir of [demoDir(id), snapshotDir(id, 1)]) {
    const mockApi = join(dir, 'files/mock-api.ts')
    const buildMock = await readFile(mockApi, 'utf8')
    await cp(join(APP_ROOT, 'tests/fixtures/selection'), dir, {
      recursive: true,
    })
    await writeFile(mockApi, `${buildMock}\n${await readFile(mockApi, 'utf8')}`)
    const entry = join(dir, 'example.tsx')
    const fixture = await readFile(entry, 'utf8')
    const title = '<CardTitle>لیست یادداشت‌ها</CardTitle>'
    if (!fixture.includes(title)) throw new Error('fixture title moved')
    await writeFile(
      entry,
      "import { routes as couponRoutes } from './files/routes';\n" +
        fixture.replace(
          title,
          '<CardTitle>{couponRoutes[0]!.options.staticData?.title}</CardTitle>',
        ),
    )
  }
  const source = await readFile(join(demoDir(id), 'example.tsx'), 'utf8')
  const lines = source.split('\n')
  const line = lines.findIndex((line) => line.includes('<table.DataTable'))
  ref = {
    id: 'header',
    file: 'example.tsx',
    line: line + 1,
    col: lines[line]!.indexOf('<table.DataTable') + 1,
    component: 'table.DataTable',
    tag: 'th',
    label: 'ستون "تاریخ ثبت"',
    text: 'تاریخ ثبت',
    snapshotTurn: 1,
  }
  await page.goto(`${server.origin}/?s=${id}`)
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'تاریخ ثبت' })
    .waitFor({ timeout: 120000 })
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('a header literal creates manual snapshot 2, a restorable line and no tray item', async () => {
  const response = await post('text-edit', {
    selection: ref,
    oldText: 'تاریخ ثبت',
    newText: 'تاریخ ویرایش',
  })
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ patched: true, turn: 2 })
  await expect
    .poll(async () =>
      (await readEvents(id)).some(
        (e) => e.type === 'manual_edit' && e.turn === 2,
      ),
    )
    .toBe(true)
  expect((await stat(snapshotDir(id, 2))).isDirectory()).toBe(true)
  await page
    .getByText('متن «تاریخ ثبت» به «تاریخ ویرایش» تغییر کرد.', { exact: true })
    .waitFor()
  expect(
    await page
      .getByRole('button', { name: 'بازگردانی این نسخه', exact: true })
      .count(),
  ).toBe(2)
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'تاریخ ویرایش' })
    .waitFor({ timeout: 30000 })
  expect(await chips().count()).toBe(0)
})

test('the next SEL_ECHO carries hand edits and restoring manual turn 2 works', async () => {
  expect((await post('messages', { text: 'SEL_ECHO' })).status).toBe(202)
  await ended(3)
  const request = JSON.stringify(server.fake.requests.at(-1))
  expect(request).toContain('[hand edits]')
  expect(request).toContain('تاریخ ثبت')
  expect(request).toContain('تاریخ ویرایش')
  expect((await post('restore', { turn: 2 })).status).toBe(204)
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'تاریخ ویرایش' })
    .waitFor({ timeout: 30000 })
})

test('unsafe text edit paths return 400 and edits during SLOW return 409', async () => {
  expect(
    (
      await post('text-edit', {
        selection: { ...ref, file: '../x', snapshotTurn: 2 },
        oldText: 'تاریخ ویرایش',
        newText: 'تازه',
      })
    ).status,
  ).toBe(400)
  expect((await post('messages', { text: 'SLOW' })).status).toBe(202)
  await page.getByRole('button', { name: 'توقف', exact: true }).waitFor()
  expect(
    (
      await post('text-edit', {
        selection: { ...ref, snapshotTurn: 2 },
        oldText: 'تاریخ ویرایش',
        newText: 'تازه',
      })
    ).status,
  ).toBe(409)
  expect((await post('cancel', {})).status).toBe(204)
  await ended(4)
})

test('canceling inline text editing restores the React-owned nodes and event handlers', async () => {
  const button = frame().getByRole('button', {
    name: 'افزایش شمارنده',
    exact: true,
  })
  const children = await button.evaluateHandle((element) => [
    ...element.childNodes,
  ])
  try {
    await select()
    await button.dblclick()
    const input = frame().locator('[contenteditable="plaintext-only"]')
    await input.fill('متن لغوشده')
    await input.press('Escape')
    expect(
      await button.evaluate(
        (element, children) =>
          element.childNodes.length === children.length &&
          children.every((child, index) => element.childNodes[index] === child),
        children,
      ),
    ).toBe(true)
    await page.getByRole('button', { name: 'انتخاب', exact: true }).click()
    await button.click()
    await expect
      .poll(() => frame().locator('[data-test="counter-value"]').textContent())
      .toBe('1')
    expect(await chips().count()).toBe(0)
  } finally {
    await children.dispose()
  }
})

test('double-clicking mock data adds the fallback note and successful text editing drops stale refs', async () => {
  await edit(
    frame().getByRole('cell', { name: 'نام یکتای آزمایشی', exact: true }),
    'نام تازه',
  )
  await page.getByText('این متن از داده می‌آید', { exact: true }).waitFor()
  await expect.poll(() => chips().count()).toBe(1)
  await chips().getByRole('button').first().click()
  await expect
    .poll(() =>
      page.getByTestId('select-bubble').locator('textarea').inputValue(),
    )
    .toBe('متن را به "نام تازه" تغییر بده')
  await page.keyboard.press('Escape')
  const response = page.waitForResponse(
    (r) => r.url().endsWith('/text-edit') && r.request().method() === 'POST',
  )
  await edit(
    frame().getByRole('button', { name: 'افزایش شمارنده', exact: true }),
    'شمارندهٔ تازه',
  )
  expect(await (await response).json()).toMatchObject({ patched: true })
  await expect.poll(() => chips().count()).toBe(0)
  await frame()
    .getByRole('button', { name: 'شمارندهٔ تازه', exact: true })
    .waitFor({ timeout: 30000 })
})

test('an ambiguous edit reports its notice and keeps the requested text as a note', async () => {
  await select()
  await page
    .frames()
    .find((f) => f.url().includes('/demo/'))!
    .evaluate((ref) => {
      window.parent.postMessage(
        {
          type: 'sketch:text-edit',
          ref: { ...ref, tag: 'th', line: 1, col: 1 },
          // A header string in both the BUILD and the selection columns.
          oldText: 'وضعیت',
          newText: 'عنوان تازه',
        },
        '*',
      )
    }, ref)
  await page
    .getByText('این متن در چند جای صفحه آمده است', { exact: true })
    .waitFor()
  await expect.poll(() => chips().count()).toBe(1)
  await chips().getByRole('button').first().click()
  await expect
    .poll(() =>
      page.getByTestId('select-bubble').locator('textarea').inputValue(),
    )
    .toBe('متن را به "عنوان تازه" تغییر بده')
  await page.keyboard.press('Escape')
  await chips().getByRole('button', { name: 'حذف', exact: true }).click()
})

test('before/after keeps the second tab and query, and a new turn removes the before demo', async () => {
  if (
    (await page
      .getByRole('button', { name: 'انتخاب', exact: true })
      .getAttribute('aria-pressed')) === 'true'
  )
    await page.getByRole('button', { name: 'انتخاب', exact: true }).click()
  await frame().getByRole('tab', { name: 'بایگانی', exact: true }).click()
  await page
    .frames()
    .find((f) => f.url().includes('/demo/'))!
    .evaluate(() =>
      history.pushState({}, '', location.pathname + '?range=week'),
    )
  expect((await post('messages', { text: 'CHANGE' })).status).toBe(202)
  await ended(6)
  await frame()
    .getByText('کدهای تخفیف', { exact: true })
    .first()
    .waitFor({ timeout: 30000 })
  const toggle = page.getByRole('button', { name: 'قبل/بعد', exact: true })
  await toggle.click()
  await expect.poll(() => toggle.getAttribute('aria-pressed')).toBe('true')
  await expect
    .poll(() => page.getByTestId('preview-frame').getAttribute('src'))
    .toContain(`/${id}.before/selection/second?range=week`)
  await frame()
    .getByText('کوپن‌ها', { exact: true })
    .first()
    .waitFor({ timeout: 30000 })
  await page.getByText(/نسخهٔ قبل.*۵/).waitFor()
  expect((await stat(demoDir(`${id}.before`))).isDirectory()).toBe(true)
  await toggle.click()
  await frame()
    .getByText('کدهای تخفیف', { exact: true })
    .first()
    .waitFor({ timeout: 30000 })
  await toggle.click()
  await expect.poll(() => toggle.getAttribute('aria-pressed')).toBe('true')
  expect((await post('messages', { text: 'SEL_ECHO' })).status).toBe(202)
  await ended(7)
  await expect.poll(() => toggle.getAttribute('aria-pressed')).toBe('false')
  await expect
    .poll(() =>
      stat(demoDir(`${id}.before`))
        .then(() => true)
        .catch(() => false),
    )
    .toBe(false)
})

test('double-clicking a header edits its literal without adding a tray item', async () => {
  const response = page.waitForResponse(
    (r) => r.url().endsWith('/text-edit') && r.request().method() === 'POST',
  )
  await edit(frame().getByText(/^(تاریخ ثبت|تاریخ ویرایش)$/), 'زمان ثبت')
  expect(await (await response).json()).toMatchObject({ patched: true })
  await frame()
    .getByRole('columnheader')
    .filter({ hasText: 'زمان ثبت' })
    .waitFor({ timeout: 30000 })
  expect(await chips().count()).toBe(0)
})
