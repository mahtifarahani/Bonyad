import { randomUUID } from 'node:crypto'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { inspectPreviewContent } from '../../preview/page-health.ts'
import { DEMOS_DIR } from '../../server/paths.ts'
import { checkPreview, closeBrowser } from '../../server/preview/browser.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser } from './server.ts'

const prefix = `e2e-look-${randomUUID()}-`
let server: Awaited<ReturnType<typeof startPreviewServer>>
let cacheDir: string
let browser: Awaited<ReturnType<typeof launchBrowser>>
let page: Awaited<ReturnType<typeof browser.newPage>>
const check = (name: string) =>
  checkPreview(`${server.origin}/demo/${prefix}${name}`, { timeoutMs: 30_000 })

beforeAll(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'sketch-look-'))
  for (const name of ['pass', 'fail'])
    await cp(
      fileURLToPath(new URL(`../fixtures/look/${name}`, import.meta.url)),
      join(DEMOS_DIR, prefix + name),
      { recursive: true },
    )
  server = await startPreviewServer(e2ePort(6034), { cacheDir })
  browser = await launchBrowser()
  page = await browser.newPage()
})

afterAll(async () => {
  await browser?.close()
  await closeBrowser()
  await server?.close()
  await Promise.all(
    ['pass', 'fail'].map((name) => cleanupSession(prefix + name)),
  )
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
})

test('the fail fixture reports each of the four checks', async () => {
  const report = await check('fail')
  expect(report).toMatchObject({ timedOut: false })
  expect(report.buildErrors).toEqual([])
  expect(report.consoleErrors).toEqual([])
  // checkPreview currently puts frameIssues in runtimeErrors, not buildErrors.
  expect(report.runtimeErrors).toEqual(
    expect.arrayContaining([
      expect.stringContaining('say it in the summary instead'),
      'Table cell shows a code «issue_triage_beacon»; show its Persian label.',
      'Table cell shows a code «voucher-review-v2»; show its Persian label.',
      'Chart label «برچسب بیرون» is cut or outside its card.',
      'Chart label «ابج» is cut or outside its card.',
      expect.stringMatching(/«شماره» breaks inside the word/),
      expect.stringMatching(/«بازنشانی» breaks inside the word/),
    ]),
  )
  expect(report.ok).toBe(false)
})

test('the pass fixture reports none of them', async () => {
  const report = await check('pass')
  expect(report).toMatchObject({
    ok: true,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
  })
})

test('a cut header text is an error; a select-all checkbox with a larger hit area is not', async () => {
  const header = (content: string) =>
    `<div data-mini-panel><main><div data-slot="table-container"><table style="table-layout:fixed;width:80px"><thead><tr><th style="width:40px;overflow:hidden;white-space:nowrap">${content}</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div></main></div>`
  const issues = async (content: string) => {
    await page.setContent(header(content))
    return (await page.evaluate(inspectPreviewContent)).frameIssues
  }
  expect(
    await issues('<span style="display:block;width:200px;height:16px"></span>'),
  ).toEqual([])
  expect(await issues('A header that does not fit')).toEqual([
    expect.stringContaining('is truncated'),
  ])
})
