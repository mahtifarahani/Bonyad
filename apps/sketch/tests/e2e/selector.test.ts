import type {
  FromPreview,
  PickedRef,
  ToPreview,
} from '../../shared/selector-protocol.ts'
import type { Browser, Locator, Page } from 'playwright'

import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { APP_ROOT, DEMOS_DIR } from '../../server/paths.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser } from './server.ts'

declare global {
  interface Window {
    __selectorMessages: FromPreview[]
  }
}

let server: Awaited<ReturnType<typeof startPreviewServer>>
let browser: Browser
let cacheDir: string
const id = `e2e-selector-${randomUUID()}`
const send = (page: Page, message: ToPreview) =>
  page.evaluate((message) => window.postMessage(message, '*'), message)
const messages = (page: Page, type: FromPreview['type']) =>
  page.evaluate(
    (type) =>
      window.__selectorMessages.filter((message) => message.type === type),
    type,
  )
const selected = async (page: Page) => {
  const list = await messages(page, 'sketch:selected')
  return list.filter((message) => message.type === 'sketch:selected')
}
// A pick that a double-click retracted does not survive in the tray.
const surviving = async (page: Page) => {
  const retracted = (await messages(page, 'sketch:retract')).map((message) =>
    message.type === 'sketch:retract' ? message.pickId : '',
  )
  return (await selected(page)).filter(
    (message) =>
      message.type === 'sketch:selected' &&
      !retracted.includes(message.pickId ?? ''),
  )
}
async function pick(page: Page, locator: Locator, add = false) {
  const count = (await selected(page)).length
  await locator.click({ modifiers: add ? ['Shift'] : [] })
  await expect.poll(async () => (await selected(page)).length).toBe(count + 1)
  return (await selected(page)).at(-1)!
}
async function open(run: (page: Page) => Promise<void>, active = true) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1200 },
  })
  try {
    await page.addInitScript(() => {
      window.__selectorMessages = []
      window.addEventListener('message', (event) => {
        if (event.source === window && event.data?.type?.startsWith('sketch:'))
          window.__selectorMessages.push(event.data)
      })
    })
    await page.goto(`${server.origin}/demo/${id}`)
    await page
      .locator('[data-mini-panel][data-sketch-panel-ready="1"]')
      .waitFor()
    await page.locator('[data-test="counter"]').waitFor()
    await expect
      .poll(async () => (await messages(page, 'sketch:ready')).length)
      .toBe(1)
    if (active) await send(page, { type: 'sketch:activate' })
    await run(page)
  } finally {
    await page.close()
  }
}

beforeAll(async () => {
  const port = e2ePort(6039)
  try {
    const result = execFileSync('lsof', [`-iTCP:${port}`, '-sTCP:LISTEN'], {
      encoding: 'utf8',
    })
    if (result.trim()) throw new Error(`port ${port} is in use`)
  } catch (error) {
    if (!(
      error &&
      typeof error === 'object' &&
      'status' in error &&
      error.status === 1
    ))
      throw error
  }
  await cp(join(APP_ROOT, 'tests/fixtures/selection'), join(DEMOS_DIR, id), {
    recursive: true,
  })
  cacheDir = await mkdtemp(join(tmpdir(), 'sketch-selector-e2e-'))
  server = await startPreviewServer(port, { cacheDir })
  browser = await launchBrowser()
})
afterAll(async () => {
  await browser?.close()
  await server?.close()
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
  await rm(join(DEMOS_DIR, id), { recursive: true, force: true })
})

test('hover shows a PM-words label', async () => {
  await open(async (page) => {
    await page.locator('[data-test="counter"]').hover()
    await expect
      .poll(async () => (await messages(page, 'sketch:hover')).at(-1))
      .toEqual({
        type: 'sketch:hover',
        label: 'دکمه "افزایش شمارنده"',
      })
    const label = page.locator('[data-sketch-label]')
    expect(await label.innerText()).toContain('دکمه «افزایش شمارنده»')
    expect(await label.innerText()).not.toMatch(/Button|example\.tsx/)
    expect(
      await label.evaluate((node) => ({
        position: getComputedStyle(node).position,
        pointerEvents: getComputedStyle(node).pointerEvents,
      })),
    ).toEqual({ position: 'fixed', pointerEvents: 'none' })
    const cases = [
      ['[data-slot="badge"]', 'برچسب «برچسب مستقل»'],
      ['[role="tab"]', 'زبانه «یادداشت‌ها»'],
      ['[data-test="entity-text"]', 'متن «نام & توضیحات»'],
    ]
    for (const [selector, expected] of cases) {
      await page.locator(selector).first().hover()
      await expect.poll(() => label.innerText()).toContain(expected)
    }
  })
})

test('click selects without triggering the app; shift adds', async () => {
  await open(async (page) => {
    const first = await pick(page, page.locator('[data-test="counter"]'))
    expect(first).toMatchObject({
      add: false,
      ref: { component: 'Button', file: 'example.tsx' },
    })
    expect(first.pickId).toEqual(expect.any(String))
    // Median of 5: one slow sample under suite load must not fail the budget.
    const latency = await page.evaluate(async () => {
      const once = () =>
        new Promise<number>((resolve) => {
          const start = performance.now()
          window.addEventListener('message', function done(event) {
            if (event.data?.type !== 'sketch:selected') return
            window.removeEventListener('message', done)
            resolve(performance.now() - start)
          })
          document
            .querySelector('[data-test="read-form"]')!
            .dispatchEvent(
              new MouseEvent('click', { bubbles: true, detail: 1 }),
            )
        })
      const samples: number[] = []
      for (let i = 0; i < 5; i++) samples.push(await once())
      return samples.sort((a, b) => a - b)[2]!
    })
    expect(latency).toBeLessThan(50)
    expect(await page.locator('[data-test="counter-value"]').innerText()).toBe(
      '0',
    )
    const second = await pick(
      page,
      page.locator('[data-test="read-form"]'),
      true,
    )
    expect(second.add).toBe(true)
    const beforeOverlayClick = (await selected(page)).length
    await page.evaluate(() => {
      const overlay = document.querySelector(
        '[data-sketch-outline], [data-sketch-selected]',
      )!
      overlay.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await page.waitForTimeout(300)
    expect((await selected(page)).length).toBe(beforeOverlayClick)
  })
})

test('a double-click retracts its pick and edits text', async () => {
  await open(async (page) => {
    const button = page.locator('[data-test="counter"]')
    await button.dblclick()
    await expect.poll(() => messages(page, 'sketch:retract')).toHaveLength(1)
    await expect.poll(async () => (await surviving(page)).length).toBe(0)
    expect(await button.getAttribute('contenteditable')).toBe('plaintext-only')
    expect(await page.locator('[data-test="counter-value"]').innerText()).toBe(
      '0',
    )
    await page.keyboard.press('Escape')
    expect(await button.getAttribute('contenteditable')).toBeNull()
  })
})

test('Enter posts text-edit, Esc posts nothing', async () => {
  await open(async (page) => {
    const button = page.locator('[data-test="counter"]')
    await button.dblclick()
    await button.fill('عنوان تازه')
    await page.keyboard.press('Enter')
    await expect
      .poll(() => messages(page, 'sketch:text-edit'))
      .toMatchObject([
        {
          type: 'sketch:text-edit',
          oldText: 'افزایش شمارنده',
          newText: 'عنوان تازه',
          ref: { component: 'Button', text: 'افزایش شمارنده' },
        },
      ])
    expect(await button.innerText()).toBe('افزایش شمارنده')
    await button.dblclick()
    await button.fill('لغو شود')
    await page.keyboard.press('Escape')
    expect(await button.innerText()).toBe('افزایش شمارنده')
    await button.dblclick()
    await button.fill('با خروج لغو شود')
    await button.blur()
    expect(await button.innerText()).toBe('افزایش شمارنده')
    expect((await messages(page, 'sketch:text-edit')).length).toBe(1)
    await expect.poll(async () => (await surviving(page)).length).toBe(0)
  })
})

test('typing a space in a sortable header edits the text instead of sorting', async () => {
  await open(async (page) => {
    const header = page.locator('th:has-text("تاریخ ثبت") button')
    await header.dblclick()
    await page.keyboard.press('Meta+a')
    await page.keyboard.type('تاریخ ثبت نام')
    await page.keyboard.press('Enter')
    await expect
      .poll(() => messages(page, 'sketch:text-edit'))
      .toMatchObject([
        { oldText: 'تاریخ ثبت', newText: 'تاریخ ثبت نام', ref: { tag: 'th' } },
      ])
  })
})

test('the ladder climbs and descends through sketch:key', async () => {
  await open(async (page) => {
    const first = await pick(page, page.locator('[data-test="counter"]'))
    await send(page, { type: 'sketch:key', key: 'up', alt: true })
    await expect.poll(async () => (await selected(page)).length).toBe(2)
    const parent = (await selected(page)).at(-1)!
    expect(parent).toMatchObject({
      replace: true,
      ref: { label: expect.stringContaining('بخش') },
    })
    await send(page, { type: 'sketch:key', key: 'down', alt: true })
    await expect.poll(async () => (await selected(page)).length).toBe(3)
    const child = (await selected(page)).at(-1)!
    expect(child).toMatchObject({ replace: true, ref: { component: 'Button' } })
    expect(child.ref.label).toBe(first.ref.label)
  })
})

test('KeyV on a Persian layout toggles', async () => {
  await open(async (page) => {
    await page.evaluate(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ر',
          code: 'KeyV',
          bubbles: true,
        }),
      ),
    )
    await expect.poll(() => messages(page, 'sketch:toggle')).toHaveLength(1)
    await page.keyboard.press('Escape')
    await expect.poll(() => messages(page, 'sketch:exit')).toHaveLength(1)
    await send(page, { type: 'sketch:deactivate' })
    const input = page.getByRole('textbox', { name: 'نام', exact: true })
    await input.focus()
    await input.press('v')
    await input.press('Escape')
    expect((await messages(page, 'sketch:toggle')).length).toBe(1)
    expect((await messages(page, 'sketch:exit')).length).toBe(1)
    await page.evaluate(() =>
      window.dispatchEvent(
        new MessageEvent('message', {
          source: null,
          data: { type: 'sketch:activate' },
        }),
      ),
    )
    await page.locator('[data-test="counter"]').click()
    expect(await page.locator('[data-test="counter-value"]').innerText()).toBe(
      '1',
    )
  })
})

test('a body cell carries its column header as hint; a form field carries its label', async () => {
  await open(async (page) => {
    const cell = await pick(
      page,
      page.getByRole('cell', { name: 'یادداشت نخست', exact: true }),
    )
    expect(cell.ref).toMatchObject({
      component: 'table.DataTable',
      hint: 'نام یادداشت',
      text: 'یادداشت نخست',
    })
    const field = await pick(
      page,
      page.getByRole('textbox', { name: 'نام', exact: true }),
    )
    expect(field.ref).toMatchObject({
      component: 'field.Input',
      hint: 'نام',
      label: 'فیلد "نام"',
    })
    const chip = await pick(
      page,
      page.locator('tbody tr:nth-child(3) [data-slot="badge"]'),
    )
    expect(chip.ref).toMatchObject({
      component: 'Badge',
      hint: 'وضعیت',
      key: expect.any(String),
    })
  })
})

test('a sorted header reads its title without the badge', async () => {
  await open(async (page) => {
    await send(page, { type: 'sketch:deactivate' })
    const header = page.getByRole('columnheader', { name: /نام یادداشت/ })
    await header.getByRole('button').click()
    await page.getByRole('menuitem', { name: 'صعودی' }).click()
    await send(page, { type: 'sketch:activate' })
    const result = await pick(page, header)
    expect(result.ref).toMatchObject({
      component: 'table.DataTable',
      text: 'نام یادداشت',
      label: 'ستون "نام یادداشت"',
    })
  })
})

test('a menu entry selects as literal-only, a library modal posts library', async () => {
  await open(async (page) => {
    const entry = page
      .locator('[data-mini-panel] [data-slot="sidebar-menu-button"]')
      .filter({ hasText: 'مدیریت یادداشت‌ها' })
      .first()
    const menu = await pick(page, entry)
    expect(menu.ref).toMatchObject({
      file: '',
      line: 0,
      col: 0,
      component: 'menu',
      label: 'منو "مدیریت یادداشت‌ها"',
    })
    await send(page, { type: 'sketch:deactivate' })
    await page.getByRole('button', { name: 'حذف یادداشت', exact: true }).click()
    await page.getByRole('alertdialog').waitFor()
    await send(page, { type: 'sketch:activate' })
    await page.getByRole('alertdialog').getByRole('button').first().click()
    await expect.poll(() => messages(page, 'sketch:library')).toHaveLength(1)
    expect((await selected(page)).length).toBe(1)
  })
})

test('deactivated preview is a normal app', async () => {
  await open(async (page) => {
    await page.locator('[data-test="counter"]').hover()
    await send(page, { type: 'sketch:deactivate' })
    await page.locator('[data-test="counter"]').click()
    expect(await page.locator('[data-test="counter-value"]').innerText()).toBe(
      '1',
    )
    await page
      .getByRole('textbox', { name: 'نام', exact: true })
      .fill('نام تازه')
    await page.locator('[data-test="read-form"]').click()
    expect(await page.locator('[data-test="form-value"]').innerText()).toBe(
      'نام تازه',
    )
    expect(
      await page.locator('[data-sketch-outline], [data-sketch-label]').count(),
    ).toBe(0)
    expect(await selected(page)).toEqual([])
  })
})

test('markers draw ✓ and ! badges by source and return after reload', async () => {
  await open(async (page) => {
    const counter = (await pick(page, page.locator('[data-test="counter"]')))
      .ref
    const chip = (
      await pick(
        page,
        page.locator('tbody tr:nth-child(3) [data-slot="badge"]'),
      )
    ).ref
    const markers: ToPreview = {
      type: 'sketch:markers',
      markers: [
        { n: 1, refs: [counter], status: 'done' },
        { n: 2, refs: [chip], status: 'not_done' },
        { n: 3, refs: [{ ...counter, line: 99999 } as PickedRef] },
      ],
    }
    await send(page, markers)
    const badge = page.locator('[data-sketch-marker="2"]')
    await expect.poll(() => badge.innerText()).toBe('۲')
    expect(await page.locator('[data-sketch-marker="1"]').innerText()).toBe('۱')
    expect(await page.locator('[data-sketch-marker="3"]').count()).toBe(0)
    const assertPosition = async () => {
      const target = await page
        .locator('tbody tr:nth-child(3) [data-slot="badge"]')
        .boundingBox()
      const box = await badge.boundingBox()
      // The pin's tip sits just inside the element's top-right corner.
      expect(box!.x).toBeCloseTo(target!.x + target!.width - 5, 0)
      expect(box!.y + box!.height).toBeCloseTo(target!.y + 5, 0)
    }
    await vi.waitFor(assertPosition)
    await page.setViewportSize({ width: 1300, height: 800 })
    await page
      .locator('tbody tr:nth-child(3) [data-slot="badge"]')
      .scrollIntoViewIfNeeded()
    await expect
      .poll(async () => {
        const target = (await page
          .locator('tbody tr:nth-child(3) [data-slot="badge"]')
          .boundingBox())!
        const box = (await badge.boundingBox())!
        return Math.round(box.y + box.height - target.y)
      })
      .toBe(5)
    await vi.waitFor(assertPosition)
    await page.addInitScript((markers) => {
      window.addEventListener('message', (event) => {
        if (event.source === window && event.data?.type === 'sketch:ready')
          window.postMessage(markers, '*')
      })
    }, markers)
    await page.reload()
    await page.locator('[data-test="counter"]').waitFor()
    await expect.poll(() => badge.innerText()).toBe('۲')
    await page
      .locator('tbody tr:nth-child(3) [data-slot="badge"]')
      .scrollIntoViewIfNeeded()
    await vi.waitFor(assertPosition)
    await send(page, { type: 'sketch:clear' })
    await expect
      .poll(() =>
        page
          .locator(
            '[data-sketch-marker], [data-sketch-outline], [data-sketch-label]',
          )
          .count(),
      )
      .toBe(0)
  })
})

test('route changes report path and query; navigate restores them', async () => {
  await open(async (page) => {
    await page.evaluate((id) => {
      history.pushState({}, '', `/demo/${id}/selection/second?sort=name`)
    }, id)
    await expect
      .poll(async () => (await messages(page, 'sketch:route')).at(-1))
      .toEqual({
        type: 'sketch:route',
        path: '/selection/second?sort=name',
      })
    await page.evaluate(
      (id) =>
        history.replaceState({}, '', `/demo/${id}/selection/first?sort=date`),
      id,
    )
    await expect
      .poll(async () => (await messages(page, 'sketch:route')).at(-1))
      .toEqual({
        type: 'sketch:route',
        path: '/selection/first?sort=date',
      })
    await page.goBack()
    await expect
      .poll(async () => (await messages(page, 'sketch:route')).at(-1))
      .toMatchObject({ path: '/selection/first' })
    await send(page, {
      type: 'sketch:navigate',
      path: '/selection/second?filter=active',
    })
    await expect
      .poll(() => page.url())
      .toBe(`${server.origin}/demo/${id}/selection/second?filter=active`)
    await expect
      .poll(() =>
        page
          .getByRole('tab', { name: 'بایگانی', exact: true })
          .getAttribute('aria-selected'),
      )
      .toBe('true')
    await page.reload()
    await page.locator('[data-test="counter"]').waitFor()
    await expect
      .poll(async () => (await messages(page, 'sketch:route')).at(-1))
      .toMatchObject({ path: '/selection/second?filter=active' })
  })
})
