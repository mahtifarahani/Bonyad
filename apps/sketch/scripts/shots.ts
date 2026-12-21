import type * as ServerModule from '../tests/e2e/server.ts'
// Vision-check screenshots: <name>-{1280x800,1440x900}-{light,dark}.png after settle().
// --setup <file.mjs> default-exports async (page, { origin }) => string | void; a returned
// string replaces --path (for routes known only after setup, like /c/<id>).
import type { Browser } from 'playwright'

import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = new Map<string, string>()
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i]!
  const next = process.argv[i + 1]
  if (next === undefined || next.startsWith('--')) args.set(key, 'true')
  else args.set(key, process.argv[++i]!)
}
const name = args.get('--name')
if (
  !name ||
  !args.get('--out') ||
  (!args.has('--origin') && !args.has('--boot'))
)
  throw new Error(
    'usage: shots.ts (--origin <url> | --boot) --path <p> --name <n> --out <dir> [--setup <file.mjs>] [--motion]',
  )
const out = resolve(args.get('--out')!)
let root: string | undefined
let server: Awaited<ReturnType<typeof ServerModule.startSketch>> | undefined
let browser: Browser | undefined
try {
  if (args.has('--boot')) {
    root = await mkdtemp(join(tmpdir(), 'sketch-shots-'))
    process.env.SKETCH_STATE_DIR = join(root, '.sketch')
    process.env.SKETCH_DEMOS_DIR = join(root, 'demos')
  }
  const { launchBrowser, settle, startSketch } =
    await import('../tests/e2e/server.ts')
  if (args.has('--boot'))
    server = await startSketch({
      port: 6040,
      previewPort: 6041,
      fakeModelPort: 6050,
    })
  const origin = server?.origin ?? args.get('--origin')!
  browser = await launchBrowser({ motion: args.has('--motion') })
  await mkdir(out, { recursive: true })
  let path = args.get('--path') ?? '/'
  const setupFile = args.get('--setup')
  if (setupFile) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    })
    await page.goto(origin)
    const setup = (await import(pathToFileURL(resolve(setupFile)).href)).default
    path = (await setup(page, { origin })) ?? path
    await page.close()
  }
  for (const [width, height] of [
    [1280, 800],
    [1440, 900],
  ] as const)
    for (const theme of ['light', 'dark'] as const) {
      const page = await browser.newPage({
        viewport: { width, height },
        colorScheme: theme,
      })
      await page.addInitScript((t) => {
        try {
          localStorage.setItem('sketch.theme', t)
        } catch {}
      }, theme)
      await page.goto(origin + path)
      await page.waitForLoadState('networkidle').catch(() => {})
      await settle(page)
      const file = join(out, `${name}-${width}x${height}-${theme}.png`)
      await page.screenshot({ path: file })
      console.log(file)
      await page.close()
    }
} finally {
  try {
    await browser?.close()
  } finally {
    try {
      await server?.stop()
    } finally {
      if (root) await rm(root, { recursive: true, force: true })
    }
  }
}
