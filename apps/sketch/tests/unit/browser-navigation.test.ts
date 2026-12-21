import type { AnyFn } from '../mock-types.ts'
import type * as PlaywrightModule from 'playwright'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { inspectLayoutGeometry } from '../../preview/layout-geometry.ts'
import { inspectPreviewContent } from '../../preview/page-health.ts'
import {
  capturePreview,
  checkPreview,
  closeBrowser,
} from '../../server/preview/browser.ts'

const { page, context, browser } = vi.hoisted(() => {
  const page = {
    addInitScript: vi.fn<AnyFn>(),
    on: vi.fn<AnyFn>(),
    goto: vi.fn<AnyFn>(),
    evaluate: vi.fn<AnyFn>(),
    screenshot: vi.fn<() => Promise<Buffer>>(async () =>
      Buffer.from('screenshot'),
    ),
  }
  const context = {
    newPage: vi.fn<() => Promise<typeof page>>(async () => page),
    close: vi.fn<() => Promise<void>>(async () => {}),
  }
  const browser = {
    newContext: vi.fn<() => Promise<typeof context>>(async () => context),
    close: vi.fn<() => Promise<void>>(async () => {}),
  }
  return { page, context, browser }
})

vi.mock('playwright', async (importOriginal) => ({
  ...(await importOriginal<typeof PlaywrightModule>()),
  chromium: { launch: async () => browser },
}))

const navigationError = new Error(
  'page.evaluate: Execution context was destroyed, most likely because of a navigation',
)

beforeEach(() => {
  vi.clearAllMocks()
  page.evaluate.mockReset().mockImplementation(async (fn) => {
    if (fn === inspectPreviewContent)
      return {
        blank: false,
        frameIssues: [],
        tables: [],
        charts: 0,
        forms: 0,
        emptyStates: 0,
        firstScreen: {
          path: '/',
          viewportHeight: 900,
          documentHeight: 900,
          verticalScroll: false,
        },
      }
    if (fn === inspectLayoutGeometry) return { findings: [], measurements: [] }
    return { ready: true, empty: false, runtime: [], overlays: [] }
  })
})

afterEach(async () => {
  await closeBrowser()
  vi.restoreAllMocks()
})

test('a navigation during readiness does not discard the reference screenshot', async () => {
  page.evaluate.mockRejectedValueOnce(navigationError)
  const shot = await capturePreview('http://preview.test/', 'reference.png')
  expect(shot.report).toMatchObject({
    ok: true,
    timedOut: false,
    buildErrors: [],
  })
  expect(shot.files).toEqual(['reference.png'])
  expect(shot.pngs).toEqual([Buffer.from('screenshot')])
  expect(context.close).toHaveBeenCalledTimes(2)
})

test('repeated navigation failures stop after two retries and keep the original error', async () => {
  page.evaluate.mockRejectedValue(navigationError)
  const report = await checkPreview('http://preview.test/', { settleMs: 0 })
  expect(report).toMatchObject({
    ok: false,
    timedOut: false,
    buildErrors: [navigationError.message],
  })
  expect(browser.newContext).toHaveBeenCalledTimes(3)
  expect(context.close).toHaveBeenCalledTimes(3)
})

test('navigation retries do not start after the original deadline', async () => {
  let now = 0
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  page.evaluate.mockImplementation(async () => {
    now += 10
    throw navigationError
  })
  expect(
    await checkPreview('http://preview.test/', { timeoutMs: 15, settleMs: 0 }),
  ).toMatchObject({
    ok: false,
    buildErrors: [navigationError.message],
  })
  expect(browser.newContext).toHaveBeenCalledTimes(2)
})

test('other browser errors are reported without retrying', async () => {
  page.evaluate.mockRejectedValueOnce(new Error('Unexpected browser failure'))
  expect(
    await checkPreview('http://preview.test/', { settleMs: 0 }),
  ).toMatchObject({
    ok: false,
    buildErrors: ['Unexpected browser failure'],
  })
  expect(browser.newContext).toHaveBeenCalledTimes(1)
})
