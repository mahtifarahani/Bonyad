import type { Browser } from 'playwright'

import { randomUUID } from 'node:crypto'
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { DEMOS_DIR } from '../../server/paths.ts'
import {
  capturePreview,
  closeBrowser,
  expandScroller,
  screenshotPreview,
} from '../../server/preview/browser.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser } from './server.ts'

const session = `e2e-full-page-${randomUUID()}`
let server: Awaited<ReturnType<typeof startPreviewServer>>
let browser: Browser
let cacheDir: string
const url = () => `${server.origin}/demo/${session}`

beforeAll(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'sketch-full-page-'))
  await cp(
    fileURLToPath(new URL('../fixtures/full-page', import.meta.url)),
    join(DEMOS_DIR, session),
    { recursive: true },
  )
  server = await startPreviewServer(e2ePort(6033), { cacheDir })
  browser = await launchBrowser()
})

afterAll(async () => {
  await browser?.close()
  await closeBrowser()
  await server?.close()
  await cleanupSession(session)
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
})

test('full captures the inner scroller as bounded tiles including below-fold content', async () => {
  const shot = await capturePreview(url(), join(cacheDir, 'full.png'), {
    full: true,
  })
  expect(shot.report).toMatchObject({ timedOut: false })
  expect(shot.pngs).toHaveLength(4)
  expect(shot.files).toEqual(
    [1, 2, 3, 4].map((n) => join(cacheDir, `full-${n}.png`)),
  )
  expect(shot.dropped).toBe(1)
  for (let i = 0; i < shot.pngs.length; i++) {
    const png = shot.pngs[i]!
    expect(png.readUInt32BE(16)).toBe(1440)
    expect(png.readUInt32BE(20)).toBeLessThanOrEqual(1400)
    expect(await readFile(shot.files[i]!)).toEqual(png)
  }
  const page = await browser.newPage()
  try {
    await page.goto('about:blank')
    const blue = await page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const pixels = context.getImageData(0, 0, image.width, image.height).data
      let count = 0
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i]! < 50 && pixels[i + 1]! > 60 && pixels[i + 2]! > 150)
          count++
      return count
    }, shot.pngs[1]!.toString('base64'))
    expect(blue).toBeGreaterThan(1000)
  } finally {
    await page.close()
  }
})

test('scrollTo captures one viewport and reports that the selector is in view', async () => {
  const shot = await capturePreview(url(), join(cacheDir, 'far.png'), {
    scrollTo: '[data-test=far]',
  })
  expect(shot.pngs).toHaveLength(1)
  expect(shot.files).toEqual([join(cacheDir, 'far.png')])
  expect(shot.pngs[0]!.readUInt32BE(20)).toBe(900)
  expect(shot.report.info).toContain(
    'scrollTo [data-test=far]: inside viewport',
  )
  expect(shot.dropped).toBe(0)
})

test('the default stays one viewport while approval saves one expanded full-page image', async () => {
  const shot = await capturePreview(url(), join(cacheDir, 'viewport.png'))
  expect(shot.pngs).toHaveLength(1)
  expect(shot.pngs[0]!.readUInt32BE(20)).toBe(900)
  const png = await screenshotPreview(url(), join(cacheDir, 'final.png'))
  expect(png.readUInt32BE(20)).toBeGreaterThan(6000)
  expect(await readFile(join(cacheDir, 'final.png'))).toEqual(png)
})

test('expandScroller reveals nested scroll content and leaves static overflow alone', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    await page.setContent(
      '<div id="static" style="height:100px;overflow-y:auto">Short</div><div id="outer" style="height:800px;overflow-y:auto"><div id="inner" style="height:400px;overflow-y:scroll"><div style="height:2500px">Long</div></div></div>',
    )
    expect(await expandScroller(page)).toBeGreaterThan(2500)
    expect(
      await page
        .locator('#inner')
        .evaluate((node) => getComputedStyle(node).overflowY),
    ).toBe('visible')
    expect(
      await page
        .locator('#outer')
        .evaluate((node) => getComputedStyle(node).overflowY),
    ).toBe('visible')
    expect(
      await page
        .locator('#static')
        .evaluate((node) => getComputedStyle(node).height),
    ).toBe('100px')
  } finally {
    await page.close()
  }
})
