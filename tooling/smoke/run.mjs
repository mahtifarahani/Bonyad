#!/usr/bin/env node
// What a new user gets: pack the four packages, install the tarballs with npm in an empty app
// outside the repository, then type-check, build and open it in Chromium.
//
//   node run.mjs           every app (after `pnpm build`)
//   node run.mjs next      one app: ui | panel | next
//   node run.mjs --keep    leave the apps on disk
//
//   ui     Vite, `@bonyad/ui` only: every subpath imported, on the oldest React ui supports
//   panel  Vite, `ravand add panel` + a full feature: the scaffold runs as printed
//   next   Next.js App Router: ui from server components, with no "use client" in the app
//
// Every app type-checks with `skipLibCheck: false`, so a broken declaration file fails here.
// `ui` and `panel` also check every code subpath under strict `nodenext` resolution.
import { execFile, spawn } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { chromium } from '@playwright/test'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../..')
const args = process.argv.slice(2)
const keep = args.includes('--keep')
const wanted = args.filter((arg) => !arg.startsWith('--'))
const work = mkdtempSync(join(tmpdir(), 'bonyad-smoke-'))

const exec = promisify(execFile)
/** Runs a command and returns its output; a failure carries that output. */
async function run(command, commandArgs, cwd) {
  try {
    const { stdout } = await exec(command, commandArgs, {
      cwd,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
      maxBuffer: 64 * 1024 * 1024,
    })
    return stdout
  } catch (error) {
    throw new Error(
      `${command} ${commandArgs.join(' ')}\n${error.stdout ?? ''}${error.stderr ?? ''}`,
      { cause: error },
    )
  }
}

/** The tarballs, exactly as `pnpm publish` would send them: name → path. */
async function pack() {
  const out = join(work, 'tarballs')
  mkdirSync(out)
  const names = ['ui', 'ravand', 'ravand-mcp']
  await Promise.all(
    names.map((name) =>
      run(
        'pnpm',
        ['pack', '--pack-destination', out],
        join(repo, 'packages', name),
      ),
    ),
  )
  const files = readdirSync(out)
  return Object.fromEntries(
    names.map((name) => [
      `@bonyad/${name}`,
      join(
        out,
        files.find((file) => new RegExp(`^bonyad-${name}-\\d`).test(file)),
      ),
    ]),
  )
}

/** An app from `apps/<name>`, installed with npm (which refuses unmet peer dependencies). */
async function install(name, dependencies) {
  const dir = join(work, name)
  mkdirSync(dir)
  try {
    cpSync(join(here, 'apps', name), dir, { recursive: true })
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name, private: true, type: 'module', dependencies }),
  )
  await run('npm', ['install', '--no-audit', '--no-fund'], dir)
  return dir
}

const freePort = { ui: 4311, panel: 4312, next: 4313 }

/** Serves the built app, opens it, runs `check`, and fails on any console error. */
async function open(name, dir, command, check) {
  const port = freePort[name]
  const url = `http://127.0.0.1:${port}`
  const server = spawn('npx', command(port), {
    cwd: dir,
    stdio: 'ignore',
    detached: true,
  })
  const browser = await chromium.launch()
  try {
    for (let i = 0; ; i++) {
      const up = await fetch(url).then(
        () => true,
        () => false,
      )
      if (up) break
      if (i === 60) throw new Error(`${name}: the server did not start`)
      await new Promise((done) => {
        setTimeout(done, 500)
      })
    }
    const page = await browser.newPage()
    const problems = []
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text())
    })
    page.on('pageerror', (error) => problems.push(error.message))
    page.setDefaultTimeout(20_000)
    await check(page, url)
    if (problems.length)
      throw new Error(`${name}: console errors\n${problems.join('\n')}`)
  } finally {
    await browser.close()
    process.kill(-server.pid)
  }
}

const preview = (port) => [
  'vite',
  'preview',
  '--port',
  String(port),
  '--strictPort',
  '--host',
  '127.0.0.1',
]

const vite = {
  '@tailwindcss/vite': '^4.3.0',
  '@types/node': '^24.0.0',
  '@types/react': '^19.0.0',
  '@types/react-dom': '^19.0.0',
  '@vitejs/plugin-react': '^6.0.0',
  tailwindcss: '^4.3.0',
  typescript: '^7.0.0',
  vite: '^8.0.0',
}

/** Writes a file importing every code subpath of `pkg` and asserting one export is not `any`. */
function writeSubpathEntry(dir, file, pkg, [checkSubpath, checkExport]) {
  const { exports } = JSON.parse(
    readFileSync(join(dir, 'node_modules', pkg, 'package.json'), 'utf8'),
  )
  const modules = Object.entries(exports)
    .filter(([subpath, target]) => target?.import && !subpath.includes('*'))
    .map(([subpath]) => `${pkg}${subpath.slice(1)}`)
  writeFileSync(
    join(dir, file),
    [
      ...modules.map((id, i) => `import * as m${i} from '${id}'`),
      `import { ${checkExport} } from '${pkg}/${checkSubpath}'`,
      `export const all = [${modules.map((_, i) => `m${i}`).join(', ')}]`,
      `// @ts-expect-error -- fails if ${checkExport} degrades to any`,
      `export const notAny: number = ${checkExport}`,
      '',
    ].join('\n'),
  )
}

/** Type-checks `file` under strict `nodenext` resolution with `skipLibCheck: false`. */
function checkNodeNext(dir, file) {
  const config = 'tsconfig.nodenext.json'
  writeFileSync(
    join(dir, config),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2023',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: false,
      },
      files: [file],
    }),
  )
  return run('npx', ['tsc', '--noEmit', '-p', config], dir)
}

const apps = {
  async ui(tarballs) {
    const dir = await install('ui', {
      ...vite,
      '@bonyad/ui': tarballs['@bonyad/ui'],
      react: '19.0.0',
      'react-dom': '19.0.0',
    })
    // One import per published subpath, so a missing file or a broken declaration shows up.
    writeSubpathEntry(dir, 'src/all.ts', '@bonyad/ui', ['button', 'Button'])
    await Promise.all([
      run('npx', ['tsc', '--noEmit'], dir),
      checkNodeNext(dir, 'src/all.ts'),
    ])
    await run('npx', ['vite', 'build'], dir)
    await open('ui', dir, preview, async (page, url) => {
      await page.goto(url)
      await page.getByRole('button', { name: 'ذخیره' }).click()
      await page.getByText('ذخیره شد').waitFor()
      await page.getByLabel('مبلغ').fill('1250000')
      await page.getByLabel('تاریخ').click()
      await page.getByRole('grid').waitFor()
      const height = await page
        .getByText('ذخیره', { exact: true })
        .evaluate((element) => element.getBoundingClientRect().height)
      if (height !== 40) throw new Error(`ui: the button is ${height}px high`)
    })
  },

  async panel(tarballs) {
    const dir = await install('panel', {
      ...vite,
      ...tarballs,
      '@tabler/icons-react': '^3.55.0',
      '@tanstack/react-form': '^1.33.5',
      '@tanstack/react-hotkeys': '^1.1.0',
      '@tanstack/react-query': '^5.107.1',
      '@tanstack/react-router': '^1.170.46',
      '@tanstack/react-table': '^9.3.1',
      '@tanstack/router-plugin': '^1.0.0',
      msw: '^3.0.5',
      react: '^19.2.0',
      'react-dom': '^19.2.0',
      sonner: '^2.0.8',
      'tailwind-variants': '^4.1.0',
      zod: '^4.6.7',
    })
    const ravand = (...rest) => run('npx', ['ravand', ...rest], dir)
    await ravand('add', 'panel', 'Shop', '--locale', 'en-US')
    await ravand('add', 'list', 'form', 'dialog', 'tabs', 'Customers')
    // The step the scaffold prints as required.
    const auth = join(dir, 'src/modules/Panel/auth.ts')
    writeFileSync(
      auth,
      readFileSync(auth, 'utf8')
        .replace(
          "Permission = 'dashboard.read'",
          "Permission = 'dashboard.read' | 'customers.read' | 'customers.write'",
        )
        .replace(
          "['dashboard.read']",
          "['dashboard.read', 'customers.read', 'customers.write']",
        ),
    )
    writeSubpathEntry(dir, 'nodenext-ravand.ts', '@bonyad/ravand', [
      'app',
      'createQueryClient',
    ])
    await run('npx', ['vite', 'build'], dir)
    await Promise.all([
      run('npx', ['tsc', '--noEmit', '--skipLibCheck', 'false'], dir),
      checkNodeNext(dir, 'nodenext-ravand.ts'),
    ])
    await ravand('check')
    await open('panel', dir, preview, async (page, url) => {
      // The mocks only run in dev, so the API is answered here.
      await page.route('**/api/customers**', (route) =>
        route.request().method() === 'POST'
          ? route.fulfill({ json: { id: '2' } })
          : route.fulfill({
              json: {
                items: [
                  {
                    id: '1',
                    name: 'Ada',
                    status: 'active',
                    createdAt: '2026-12-01',
                  },
                ],
                total: 1,
              },
            }),
      )
      await page.goto(`${url}/customers`)
      await page.getByText('Ada').waitFor()
      await page.goto(`${url}/customers/new`)
      await page.locator('button[type=submit]').click()
      await page.locator('[aria-invalid=true]').first().waitFor()
      await page.locator('form input').first().fill('Grace')
      await page.locator('button[type=submit]').click()
      await page.locator('[data-sonner-toast]').waitFor()
    })
  },

  async next(tarballs) {
    const dir = await install('next', {
      '@bonyad/ui': tarballs['@bonyad/ui'],
      '@tailwindcss/postcss': '^4.3.0',
      '@types/node': '^24.0.0',
      '@types/react': '^19.0.0',
      '@types/react-dom': '^19.0.0',
      next: '^16.0.0',
      react: '^19.0.0',
      'react-dom': '^19.0.0',
      tailwindcss: '^4.3.0',
      typescript: '^5.9.0',
    })
    // `next build` renders every page on the server and type-checks.
    await run('npx', ['next', 'build'], dir)
    await open(
      'next',
      dir,
      (port) => ['next', 'start', '-p', String(port), '-H', '127.0.0.1'],
      async (page, url) => {
        await page.goto(url)
        await page.getByRole('button', { name: 'Open' }).click()
        await page.getByRole('dialog', { name: 'Order' }).waitFor()
        await page.keyboard.press('Escape')
        await page.getByLabel('Total').fill('1250000')
        await page.getByLabel('Due date').click()
        await page.getByRole('grid').waitFor()
      },
    )
  },
}

const names = wanted.length ? wanted : Object.keys(apps)
const unknown = names.filter((name) => !apps[name])
if (unknown.length) {
  console.error(
    `unknown app: ${unknown.join(', ')} (${Object.keys(apps).join(' | ')})`,
  )
  process.exit(2)
}

let failed = false
try {
  const tarballs = await pack()
  // Independent apps, each in its own folder and on its own port.
  await Promise.all(
    names.map(async (name) => {
      const started = Date.now()
      try {
        await apps[name](tarballs)
        console.log(`✓ ${name} (${Math.round((Date.now() - started) / 1000)}s)`)
      } catch (error) {
        failed = true
        console.error(`✗ ${name}\n${error.message}`)
        // Shown on the run's summary page, which needs no sign-in to read.
        if (process.env.GITHUB_ACTIONS) {
          const text = `${name}: ${error.message.slice(-4000)}`
          console.log(
            `::error::${text.replaceAll('%', '%25').replaceAll('\r', '').replaceAll('\n', '%0A')}`,
          )
        }
      }
    }),
  )
} finally {
  if (keep) console.log(`kept: ${work}`)
  else rmSync(work, { recursive: true, force: true })
}
process.exit(failed ? 1 : 0)
