import type { Browser } from 'playwright'

import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { DEMOS_DIR } from '../../server/paths.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'
import { launchBrowser } from './server.ts'

let server: Awaited<ReturnType<typeof startPreviewServer>>
let browser: Browser
let cacheDir: string
const ids = [
  `e2e-revision-${randomUUID()}`,
  `e2e-revision-${randomUUID()}`,
  `e2e-revision-${randomUUID()}`,
  `e2e-revision-${randomUUID()}`,
]
const source = (withDetail = true, start = '/tickets') => `
import { createRoute } from '@tanstack/react-router';
import { MiniPanel, panelRoute } from '../../preview/mini-panel';
const routes = [
  createRoute({ getParentRoute: () => panelRoute, path: '/tickets', staticData: { title: 'تیکت‌ها', menu: {} }, component: () => <div>First page</div> }),
  ${withDetail ? "createRoute({ getParentRoute: () => panelRoute, path: '/tickets/$id/info', staticData: { title: 'جزئیات تیکت' }, component: () => <div>Detail page</div> })," : ''}
];
export default () => <MiniPanel routes={routes} start='${start}' />;
`
async function writeDemo(id: string, withDetail = true, start?: string) {
  await mkdir(join(DEMOS_DIR, id), { recursive: true })
  await writeFile(join(DEMOS_DIR, id, 'example.tsx'), source(withDetail, start))
}
beforeAll(async () => {
  await Promise.all(
    ids
      .slice(0, 3)
      .map((id, i) =>
        writeDemo(id, true, i === 2 ? '/tickets?status=open' : undefined),
      ),
  )
  cacheDir = await mkdtemp(join(tmpdir(), 'sketch-revision-e2e-'))
  server = await startPreviewServer(e2ePort(6031), { cacheDir })
  browser = await launchBrowser()
})
afterAll(async () => {
  await browser?.close()
  await server?.close()
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
  await Promise.all(ids.map(cleanupSession))
})

test('revision iframe replacement keeps a detail URL, falls back when removed, and isolates demos', async () => {
  const page = await browser.newPage()
  const base = `${server.origin}/demo/${ids[0]}`
  try {
    await page.route(`${server.origin}/revision-host`, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<iframe style="width:1440px;height:900px" src="${base}"></iframe>`,
      }),
    )
    await page.goto(`${server.origin}/revision-host`)
    await page
      .frameLocator('iframe')
      .getByText('First page', { exact: true })
      .waitFor()
    const frame = page
      .frames()
      .find((frame) => frame.url().includes(`/demo/${ids[0]}`))!
    await frame.evaluate(() => {
      history.pushState(
        null,
        '',
        location.pathname.replace(/\/tickets$/, '/tickets/42/info') +
          '?status=open#history',
      )
      dispatchEvent(new PopStateEvent('popstate'))
    })
    await page
      .frameLocator('iframe')
      .getByText('Detail page', { exact: true })
      .waitFor()
    const detailURL = frame.url()
    // A hard reload (reload button, restore) mounts the original base URL in a fresh iframe.
    async function replaceFrame(url = base) {
      await page.locator('iframe').evaluate((element, url) => {
        const next = element.cloneNode() as HTMLIFrameElement
        next.src = url
        element.replaceWith(next)
      }, url)
    }
    await writeFile(
      join(DEMOS_DIR, ids[0], 'example.tsx'),
      source().replace('First page', 'Updated first page'),
    )
    await replaceFrame()
    await expect
      .poll(
        async () =>
          page
            .frameLocator('iframe')
            .getByText('Detail page', { exact: true })
            .count(),
        { timeout: 30_000 },
      )
      .toBe(1)
    expect(
      page
        .frames()
        .find((frame) => frame.url().includes(`/demo/${ids[0]}`))
        ?.url(),
    ).toBe(detailURL)

    await replaceFrame(`${server.origin}/demo/${ids[1]}`)
    await page
      .frameLocator('iframe')
      .getByText('First page', { exact: true })
      .waitFor()
    expect(
      page
        .frames()
        .find((frame) => frame.url().includes(`/demo/${ids[1]}`))
        ?.url(),
    ).toMatch(/\/tickets$/)

    await writeDemo(ids[0], false)
    await replaceFrame()
    await page
      .frameLocator('iframe')
      .getByText('First page', { exact: true })
      .waitFor()
    expect(
      page
        .frames()
        .find((frame) => frame.url().includes(`/demo/${ids[0]}`))
        ?.url(),
    ).toBe(`${base}/tickets`)
  } finally {
    await page.close()
  }
})

test('a valid explicit deep link opens directly instead of resetting to start', async () => {
  const page = await browser.newPage()
  try {
    const url = `${server.origin}/demo/${ids[1]}/tickets/91/info?status=open#history`
    await page.goto(url)
    await expect
      .poll(
        async () => page.getByText('Detail page', { exact: true }).count(),
        { timeout: 30_000 },
      )
      .toBe(1)
    expect(page.url()).toBe(url)
  } finally {
    await page.close()
  }
})

test('the bare root redirects to a start that carries a query', async () => {
  const page = await browser.newPage()
  const base = `${server.origin}/demo/${ids[2]}`
  try {
    await page.goto(base)
    await page
      .getByText('First page', { exact: true })
      .waitFor({ timeout: 30_000 })
    await page.evaluate((root) => {
      history.pushState(null, '', root)
      dispatchEvent(new PopStateEvent('popstate'))
    }, `/demo/${ids[2]}/`)
    await expect
      .poll(() => page.url(), { timeout: 30_000 })
      .toBe(`${base}/tickets?status=open`)
    await page
      .getByText('First page', { exact: true })
      .waitFor({ timeout: 30_000 })
  } finally {
    await page.close()
  }
})

test('new pages in files/routes.tsx show up without a reload', async () => {
  const id = ids[3]!
  const routes = (...paths: string[]) => `
import type { AnyRoute } from '@tanstack/react-router';
import { createRoute } from '@tanstack/react-router';
import { panelRoute } from '../../../preview/mini-panel';
export const routes: AnyRoute[] = [${paths.map((path) => `createRoute({ getParentRoute: () => panelRoute, path: '/${path}', staticData: { title: '${path}', menu: {} }, component: () => <div>Page {'${path}'}</div> })`).join(', ')}];
`
  const file = join(DEMOS_DIR, id, 'files/routes.tsx')
  await mkdir(join(DEMOS_DIR, id, 'files'), { recursive: true })
  await writeFile(file, routes())
  await writeFile(
    join(DEMOS_DIR, id, 'example.tsx'),
    `import { MiniPanel } from '../../preview/mini-panel';
import { routes } from './files/routes';
export default function PreviewScreen() { return <MiniPanel routes={routes} />; }
`,
  )
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    await page.goto(`${server.origin}/demo/${id}`)
    await page.locator('[data-sketch-panel-ready]').waitFor({ timeout: 30_000 })
    await page.evaluate(() => Object.assign(window, { sameDocument: true }))
    // The first page replaces the empty panel.
    await writeFile(file, routes('alpha'))
    await page.getByText('Page alpha').waitFor({ timeout: 15_000 })
    // A later one joins the menu and opens.
    await writeFile(file, routes('alpha', 'beta'))
    await page
      .getByRole('link', { name: 'beta' })
      .first()
      .click({ timeout: 15_000 })
    await page.getByText('Page beta').waitFor({ timeout: 15_000 })
    expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  } finally {
    await page.close()
  }
})
