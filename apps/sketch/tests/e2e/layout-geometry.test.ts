import type { Browser, Page } from 'playwright'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { inspectLayoutGeometry } from '../../preview/layout-geometry.ts'
import { launchBrowser } from './server.ts'

let browser: Browser
let page: Page
beforeAll(async () => {
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
})
afterAll(async () => {
  await browser?.close()
})

const font = "font:400 14px/20px 'Vazirmatn','Helvetica',sans-serif;"
async function inspect(body: string, style = '') {
  await page.setContent(
    `<!doctype html><html dir="rtl"><body style="margin:0;${font}${style}">${body}</body></html>`,
  )
  const { findings } = await page.evaluate(inspectLayoutGeometry)
  return findings
}
const checks = (findings: Awaited<ReturnType<typeof inspect>>) =>
  findings.map((f) => f.check)

const header = (
  controlHeight: number,
) => `<main style="display:block;padding:24px"><article>
  <header style="display:flex;align-items:end;gap:16px;padding:16px 0">
    <div style="flex:1"><h4 style="margin:0;font-size:34px;line-height:42px">مدیریت سفارش</h4></div>
    <div style="display:flex;align-items:center"><div data-slot="select-trigger" style="width:300px;height:${controlHeight}px;background:#e8e8e8"></div></div>
  </header></article></main>`

test('a 56px select beside an end-aligned H4 is off centre; the small select passes', async () => {
  const bad = await inspect(header(56))
  expect(checks(bad)).toEqual(['header-alignment'])
  expect(bad[0]).toMatchObject({ severity: 'error', element: { tag: 'div' } })
  expect(bad[0]!.message).toContain("PageLayout's or TabLayout's actions")
  expect(await inspect(header(48))).toEqual([])
})

const card = (padding: number) =>
  `<main style="display:block;background:#f5f5f5;padding:24px"><section style="background:#fff"><div data-slot="card" style="padding:${padding}px"><h5 style="margin:0;font-size:20px;line-height:32px">لیست سفارش‌ها</h5></div></section></main>`

test('a list title flush to its card edge fails; the padded one passes', async () => {
  const bad = await inspect(card(0))
  expect(checks(bad)).toEqual(['edge-inset'])
  expect(bad[0]!.message).toContain('CardHeader')
  expect(await inspect(card(16))).toEqual([])
})

const toolbar = (offset: number) => `<main><div data-slot="card">
  <div style="display:flex;gap:4px;height:80px;align-items:flex-start">
    <button data-slot="button" style="width:40px;height:40px"></button>
    <button data-slot="button" style="width:40px;height:40px;margin-top:${offset}px"></button>
  </div>
  <div data-slot="table-container"><table><tbody><tr><td>x</td></tr></tbody></table></div></div></main>`

test('toolbar icons off the row centre fail; aligned icons pass', async () => {
  const bad = await inspect(toolbar(6))
  expect(checks(bad)).toEqual(['toolbar-icons'])
  expect(await inspect(toolbar(0))).toEqual([])
})

const actions = (
  width: number,
) => `<main><div data-slot="table-container"><table style="table-layout:fixed;width:${width + 200}px">
  <thead><tr><th style="width:200px">نام</th><th style="width:${width}px;overflow:hidden">عملیات</th></tr></thead>
  <tbody><tr><td>x</td><td style="overflow:hidden;padding:0 8px"><button style="padding:4px 12px;overflow-wrap:anywhere;font:inherit">مشاهده</button></td></tr></tbody>
  </table></div></main>`

test('«مشاهده» in a 70px actions column breaks inside the word and is cut off', async () => {
  const bad = await inspect(actions(70))
  expect(checks(bad)).toEqual(['word-break'])
  const message = bad.find((f) => f.check === 'word-break')!.message
  expect(message).toContain("{ id: 'actions', size, minSize }")
  expect(await inspect(actions(150))).toEqual([])
})

test('a button wider than its clipping cell is cut off; a cell that fits it passes', async () => {
  const cell = (width: number) =>
    `<main><div data-slot="table-container"><table style="table-layout:fixed;width:${width}px"><tbody><tr><td style="width:${width}px;overflow:hidden;padding:0"><button style="white-space:nowrap;padding:4px 24px;font:inherit">مشاهده</button></td></tr></tbody></table></div></main>`
  const bad = await inspect(cell(50))
  expect(checks(bad)).toEqual(['clipped'])
  expect(bad[0]!.message).toContain('cut off by its cell')
  expect(await inspect(cell(150))).toEqual([])
})

test('a link rendered as a Button is measured like a button', async () => {
  const link = (width: number) =>
    `<main><div data-slot="table-container"><table style="table-layout:fixed;width:${width}px"><tbody><tr><td style="width:${width}px;padding:0 8px"><a data-slot="button" style="display:block;overflow-wrap:anywhere">مشاهده</a></td></tr></tbody></table></div></main>`
  expect(checks(await inspect(link(40)))).toEqual(['word-break'])
  expect(await inspect(link(150))).toEqual([])
})

const heading = (
  width: number,
  title: string,
  wrap: string,
) => `<main><div data-slot="table-container"><table style="table-layout:fixed;width:${width}px">
  <thead><tr><th style="width:${width}px"><span style="display:block;overflow-wrap:${wrap}">${title}</span></th></tr></thead></table></div></main>`

test('headers: an in-word break and a third line fail; two word-boundary lines pass', async () => {
  const inWord = await inspect(heading(14, 'شماره', 'anywhere'))
  expect(checks(inWord)).toEqual(['word-break'])
  const three = await inspect(
    heading(60, 'تاریخ ثبت نهایی سفارش مشتری', 'normal'),
  )
  expect(checks(three)).toEqual(['header-lines'])
  expect(three[0]!.message).toMatch(/takes [3-9] lines/)
  expect(
    await inspect(heading(90, 'تاریخ ثبت نهایی سفارش مشتری', 'normal')),
  ).toEqual([])
})

test('a page wider than the viewport fails; a page that fits passes', async () => {
  const bad = await inspect(
    '<main><div style="width:2000px;height:20px">wide</div></main>',
  )
  expect(checks(bad)).toEqual(['page-overflow'])
  expect(bad[0]!.message).toContain('scrolls sideways')
  expect(
    await inspect(
      '<main><div style="width:900px;height:20px">fits</div></main>',
    ),
  ).toEqual([])
})

const chart = (
  ticks: { y: number; text: string }[],
  anchorX = 40,
  svgWidth = 300,
) =>
  `<main><section data-slot="card" style="padding:16px"><h6 style="margin:0">سفارش‌ها در هفته</h6>
  <div class="ts-chart-host" dir="ltr" style="width:${svgWidth}px;height:200px"><svg class="ts-chart" width="${svgWidth}" height="200" viewBox="0 0 ${svgWidth} 200">
  <g class="ts-chart__axes">${ticks
    .map(
      (tick, i) =>
        `<text data-ts-key="y-tick-label:${i}" x="${anchorX}" y="${tick.y}" text-anchor="end" font-size="14">${tick.text}</text>`,
    )
    .join('')}</g></svg></div></section></main>`

test('y-axis labels packed closer than their height overlap; spaced ones pass', async () => {
  const bad = await inspect(
    chart([
      { y: 100, text: '۱۲۰۰' },
      { y: 106, text: '۱۳۰۰' },
    ]),
  )
  expect(checks(bad)).toEqual(['chart-labels'])
  expect(bad[0]!.message).toContain('«سفارش‌ها در هفته»')
  expect(bad[0]!.message).toContain('wider left margin')
  expect(
    await inspect(
      chart([
        { y: 60, text: '۱۲۰۰' },
        { y: 120, text: '۱۳۰۰' },
      ]),
    ),
  ).toEqual([])
})

test('a y-axis label that runs past the svg edge is cut; a wide enough axis passes', async () => {
  const ticks = [{ y: 100, text: '۱۲۰۰۰۰۰۰۰۰' }]
  const bad = await inspect(chart(ticks, 30))
  expect(checks(bad)).toEqual(['chart-labels'])
  expect(bad[0]!.message).toMatch(/cut off by [\d.]+px/)
  expect(await inspect(chart(ticks, 140))).toEqual([])
})

const numberCard = (body: string, height = 0) =>
  `<main><section data-slot="card" style="padding:16px;box-sizing:border-box;min-height:${height}px">${body}</section></main>`

test('a card link off its title line fails; on the line, or on a row of its own, it passes', async () => {
  const header = (top: number, inset = 0) =>
    numberCard(
      `<div style="position:relative;height:80px"><div data-slot="card-title" style="height:20px">Orders</div><div data-slot="card-action"><a href="#" style="position:absolute;left:0;padding-left:${inset}px;top:${top}px;height:20px">All</a></div></div>`,
    )
  expect(checks(await inspect(header(8)))).toEqual(['card-action'])
  expect(checks(await inspect(header(0, 13)))).toEqual(['card-action'])
  expect(await inspect(header(1))).toEqual([])
  expect(await inspect(header(40))).toEqual([])
})

test('a stretched card with a blank end fails; a full one passes', async () => {
  const body = '<div data-slot="card-title">Status</div><p>12 orders</p>'
  expect(checks(await inspect(numberCard(body, 300)))).toEqual(['card-blank'])
  expect(await inspect(numberCard(body, 90))).toEqual([])
})

test('three cut names in a column fail; one long name is only a long name', async () => {
  const table = (names: string[]) =>
    `<main><table><tbody>${names
      .map(
        (name) =>
          `<tr><td><a href="#" style="display:block;width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${name}</a></td></tr>`,
      )
      .join('')}</tbody></table></main>`
  const long = 'A very long supplier name'
  expect(checks(await inspect(table([long, long, long])))).toEqual([
    'names-cut',
  ])
  expect(await inspect(table([long, 'Ali', 'Sara']))).toEqual([])
})

test('a placeholder wider than its input fails', async () => {
  const input = (width: number) =>
    `<main><input placeholder="Search by name, phone or code" style="width:${width}px;padding:0 8px" /></main>`
  expect(checks(await inspect(input(90)))).toEqual(['placeholder-cut'])
  expect(await inspect(input(400))).toEqual([])
})
