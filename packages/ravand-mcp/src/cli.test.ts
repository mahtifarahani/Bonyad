// The `ravand` CLI as people run it: built, spawned, with stdout as a pipe.
import { execFileSync, spawn } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const pkg = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const demo = resolve(pkg, '../../apps/demo')
let out: string
let cli: string
const dirs: string[] = []

beforeAll(() => {
  // Build into a temporary folder so the test runs this source without touching dist/.
  const root = mkdtempSync(join(tmpdir(), 'ravand-cli-build-'))
  dirs.push(root)
  out = join(root, 'dist')
  cpSync(join(pkg, 'data'), join(root, 'data'), { recursive: true })
  execFileSync(
    join(pkg, 'node_modules/.bin/tsc'),
    ['-p', join(pkg, 'tsconfig.build.json'), '--outDir', out],
    { cwd: pkg, stdio: 'inherit' },
  )
  writeFileSync(join(out, 'package.json'), '{ "type": "module" }\n')
  cli = join(out, 'cli.js')
}, 120_000)

afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

/** Runs `ravand …` with piped stdio and resolves once the process has exited. */
function ravand(args: string[], cwd = pkg) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (done, fail) => {
      const child = spawn(process.execPath, [cli, ...args], {
        cwd,
        // pnpm's NODE_PATH would find this repo's msw in every app.
        env: { ...process.env, NODE_PATH: '' },
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      const stdout: Buffer[] = []
      const stderr: Buffer[] = []
      child.stdout.on('data', (chunk: Buffer) => stdout.push(chunk))
      child.stderr.on('data', (chunk: Buffer) => stderr.push(chunk))
      child.on('error', fail)
      child.on('close', (code) =>
        done({
          code,
          stdout: Buffer.concat(stdout).toString('utf8'),
          stderr: Buffer.concat(stderr).toString('utf8'),
        }),
      )
    },
  )
}

function app(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'ravand-cli-'))
  dirs.push(dir)
  writeFileSync(join(dir, 'package.json'), '{}\n')
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), code)
  }
  return dir
}

const featureApp = () =>
  app({
    'src/main.tsx': 'export {}\n',
    'src/modules/Users/api.ts':
      "import { request } from '@/modules/API/client'\nexport const users = () => request()\n",
    'src/modules/Users/Page.tsx': 'export function UsersPage() {}\n',
    'src/modules/Groups/api.ts':
      "import { request } from '@/modules/API/client'\nexport const groups = () => request()\n",
    'src/modules/Groups/Page.tsx':
      'export function GroupsPage() { return fetch("/groups") }\n',
  })

describe('ravand --help', () => {
  it.each([
    [['--help']],
    [['-h']],
    [['help']],
    [['add', '--help']],
    [['add', '-h']],
    [['add', 'list', 'Customers', '--help']],
    [['check', '--help']],
    [['check', '-h']],
  ])('ravand %j prints help and exits 0', async (args) => {
    const { code, stdout } = await ravand(args)
    expect(code).toBe(0)
    expect(stdout).toContain('Usage')
  })

  it('documents --api-prefix', async () => {
    expect((await ravand(['add', '--help'])).stdout).toContain(
      '--api-prefix <p>',
    )
  })

  it('exits 2 on usage errors', async () => {
    expect((await ravand([])).code).toBe(2)
    expect((await ravand(['nope'])).code).toBe(2)
    expect((await ravand(['add'])).code).toBe(2)
    expect((await ravand(['add', 'list'])).code).toBe(2)
  })
})

describe('ravand check', () => {
  it('passes the demo, from the app and from its src/', async () => {
    for (const path of [demo, join(demo, 'src')]) {
      const { code, stdout } = await ravand(['check', path])
      expect(code).toBe(0)
      expect(stdout).toMatch(/ 0 problems/)
    }
    expect((await ravand(['check'], demo)).code).toBe(0)
    expect((await ravand(['check', '.'], demo)).code).toBe(0)
  })

  it('checks one module without false http-client problems on its api.ts', async () => {
    const dir = featureApp()
    const { code, stdout } = await ravand(
      ['check', 'src/modules/Users', '--json'],
      dir,
    )
    expect(code).toBe(0)
    expect(JSON.parse(stdout)).toMatchObject({ files: 2, problems: [] })
  })

  it('checks every path given', async () => {
    const dir = featureApp()
    const { code, stdout } = await ravand(
      ['check', 'src/modules/Users', 'src/modules/Groups', '--json'],
      dir,
    )
    expect(code).toBe(1)
    const result = JSON.parse(stdout)
    expect(result.files).toBe(4)
    expect(result.problems).toMatchObject([
      { rule: 'http-client', file: 'modules/Groups/Page.tsx' },
    ])
  })

  it('checks individual files', async () => {
    const dir = featureApp()
    const users = await ravand(
      [
        'check',
        'src/modules/Users/api.ts',
        'src/modules/Users/Page.tsx',
        '--json',
      ],
      dir,
    )
    expect(users.code).toBe(0)
    expect(JSON.parse(users.stdout)).toMatchObject({ files: 2, problems: [] })
    const groups = await ravand(['check', 'src/modules/Groups/Page.tsx'], dir)
    expect(groups.code).toBe(1)
    expect(groups.stdout).toContain('1 files, 1 problem,')
  })

  it('checks the whole app folder', async () => {
    const dir = featureApp()
    const { code, stdout } = await ravand(['check', dir, '--json'])
    expect(code).toBe(1)
    expect(JSON.parse(stdout)).toMatchObject({
      root: join(dir, 'src'),
      files: 5,
    })
  })

  it('reports a missing path without a stack trace', async () => {
    const { code, stderr } = await ravand(['check', 'does/not/exist'])
    expect(code).toBe(2)
    expect(stderr).toMatch(/^Path not found: "does\/not\/exist"/)
    expect(stderr).not.toContain('    at ')
  })

  it('writes all of a JSON report past 64 KiB to a pipe', async () => {
    const calls = Array.from({ length: 600 }, (_, i) => `useThing${i}()`)
    const dir = app({
      'src/routes/(app)/big.tsx': `${calls.join('\n')}\nexport const Route = {}\n`,
    })
    const { code, stdout } = await ravand(['check', dir, '--json'])
    expect(Buffer.byteLength(stdout)).toBeGreaterThan(70_000)
    const result = JSON.parse(stdout)
    expect(result.problems).toHaveLength(600)
    expect(code).toBe(1)
  })
})

describe('ravand add', () => {
  it('scaffolds a singular feature that passes ravand check', async () => {
    const dir = app({})
    const add = await ravand(['add', 'list', 'form', 'tabs', 'Customer'], dir)
    expect(add.code).toBe(0)
    expect(
      readFileSync(
        join(dir, 'src/modules/Customer/modules/Create/Page.tsx'),
        'utf8',
      ),
    ).toContain('export function CustomerCreatePage()')
    const result = await ravand(['check'], dir)
    expect(result.stdout).toMatch(/ 0 problems/)
    expect(result.code).toBe(0)
  })

  it.each([
    [[], '/api/customers'],
    [['--api-prefix', ''], '/customers'],
    [['--api-prefix', '/v1'], '/v1/customers'],
    [['--api-prefix=/v1/'], '/v1/customers'],
  ])('ravand add … %j requests %s', async (flags, endpoint) => {
    const { code, stdout } = await ravand([
      'add',
      'list',
      'form',
      'Customers',
      '--dry-run',
      ...flags,
    ])
    expect(code).toBe(0)
    expect(stdout).toContain(`\`${endpoint}?\${toSearchParams({`)
    expect(stdout).toContain(`request<Customer>('${endpoint}', {`)
  })

  it('scaffolds a starter panel without a feature name and passes ravand check', async () => {
    // An msw without a worker to copy, wherever the temporary folder is.
    const dir = app({ 'node_modules/msw/package.json': '{ "exports": {} }' })
    const added = await ravand(['add', 'panel', '--locale', 'en'], dir)
    expect(added.code).toBe(0)
    expect(added.stdout).toContain('wrote vite.config.ts')
    expect(added.stdout).toContain('wrote src/main.tsx')
    expect(readFileSync(join(dir, 'vite.config.ts'), 'utf8')).toContain(
      "routeToken: '__layout'",
    )
    expect(added.stdout).toContain('msw init public --save')
    // The check says what to run.
    const checked = await ravand(['check', dir])
    expect(checked.code).toBe(1)
    expect(checked.stdout).toContain('msw init public --save')
    expect(checked.stdout).toMatch(/ 1 problem,/)
  })

  it("copies MSW's worker, and writes features in the panel's language", async () => {
    const dir = app({})
    const msw = join(dir, 'node_modules/msw')
    mkdirSync(msw, { recursive: true })
    writeFileSync(join(msw, 'mockServiceWorker.js'), '// worker')
    writeFileSync(join(dir, 'package.json'), '{}')
    const added = await ravand(['add', 'panel', '--title', 'کلینیک مهر'], dir)
    expect(added.stdout).toContain('wrote public/mockServiceWorker.js')
    expect((await ravand(['check', dir])).stdout).toMatch(/ 0 problems/)
    // Written just now: no word about it, or about the files that are new.
    expect(added.stdout).not.toMatch(/msw init|are kept/)
    const feature = await ravand(['add', 'list', 'form', 'Patients'], dir)
    expect(feature.stdout).toContain(
      "changed src/modules/Panel/auth.ts: added 'patients.read' and 'patients.write'",
    )
    expect(feature.stdout).not.toContain('REQUIRED')
    expect(
      readFileSync(join(dir, 'src/modules/Patients/schemas.ts'), 'utf8'),
    ).toContain("label: 'جستجو'")
  })

  it("takes a name after `panel` as the panel's name, with the same steps done", async () => {
    const dir = app({ 'node_modules/msw/mockServiceWorker.js': '// worker' })
    writeFileSync(join(dir, 'package.json'), '{}')
    const added = await ravand(['add', 'panel', 'کلینیک مهر'], dir)
    expect(added.code).toBe(0)
    expect(added.stdout).toContain('wrote public/mockServiceWorker.js')
    expect(added.stdout).not.toContain('msw init')
    const html = readFileSync(join(dir, 'index.html'), 'utf8')
    expect(html).toContain('<html lang="fa" dir="rtl">')
    expect(html).toContain('<title>کلینیک مهر</title>')
  })

  it('writes package.json, .gitignore and pnpm-workspace.yaml in an empty folder and never overwrites existing ones', async () => {
    const empty = mkdtempSync(join(tmpdir(), 'ravand-cli-empty-'))
    dirs.push(empty)
    const created = await ravand(
      ['add', 'panel', 'Ops Panel', '--locale', 'en'],
      empty,
    )
    expect(created.code).toBe(0)
    expect(created.stdout).toContain('wrote package.json')
    expect(created.stdout).toContain('wrote .gitignore')
    expect(created.stdout).toContain('wrote pnpm-workspace.yaml')
    const pkg = JSON.parse(
      readFileSync(join(empty, 'package.json'), 'utf8'),
    ) as {
      name: string
      type: string
      scripts: Record<string, string>
    }
    expect(pkg.name).toBe('ops-panel')
    expect(pkg.type).toBe('module')
    expect(pkg.scripts.dev).toBe('vite')
    expect(readFileSync(join(empty, '.gitignore'), 'utf8')).toContain(
      'node_modules',
    )
    expect(readFileSync(join(empty, 'pnpm-workspace.yaml'), 'utf8')).toContain(
      'esbuild: true',
    )

    // Existing project files are never overwritten, even with --force.
    const existing = app({
      'package.json': '{"name":"mine"}\n',
      '.gitignore': 'custom-ignore\n',
      'pnpm-workspace.yaml': 'onlyBuiltDependencies:\n  - esbuild\n',
      'index.html': '<!-- mine -->',
    })
    const kept = await ravand(
      ['add', 'panel', '--locale', 'fa', '--force'],
      existing,
    )
    expect(kept.code).toBe(0)
    expect(kept.stdout).toContain('kept your package.json')
    expect(kept.stdout).toContain('kept your .gitignore')
    expect(kept.stdout).toContain('kept your pnpm-workspace.yaml')
    expect(kept.stdout).toContain('kept your index.html')
    expect(kept.stdout).toContain('wrote tsconfig.json')
    expect(readFileSync(join(existing, 'package.json'), 'utf8')).toBe(
      '{"name":"mine"}\n',
    )
    expect(readFileSync(join(existing, '.gitignore'), 'utf8')).toBe(
      'custom-ignore\n',
    )
    expect(readFileSync(join(existing, 'pnpm-workspace.yaml'), 'utf8')).toBe(
      'onlyBuiltDependencies:\n  - esbuild\n',
    )
    expect(readFileSync(join(existing, 'index.html'), 'utf8')).toBe(
      '<!-- mine -->',
    )
  })

  it('keeps an index.html and tsconfig.json that are already there', async () => {
    const dir = app({})
    writeFileSync(join(dir, 'index.html'), '<!-- mine -->')
    const added = await ravand(['add', 'panel', '--locale', 'fa'], dir)
    expect(added.code).toBe(0)
    expect(added.stdout).toContain('kept your index.html')
    expect(added.stdout).toContain('wrote tsconfig.json')
    expect(readFileSync(join(dir, 'index.html'), 'utf8')).toBe('<!-- mine -->')
  })

  it.each([
    ['pnpm-workspace.yaml', "packages:\n  - 'apps/*'\n"],
    ['package.json', '{ "workspaces": ["apps/*"] }'],
  ])('writes nothing in a workspace root (%s)', async (file, code) => {
    const root = app({ [file]: code, 'apps/admin/package.json': '{}' })
    const before = readdirSync(root)
    for (const args of [
      ['add', 'panel', 'Shop'],
      ['add', 'list', 'Orders'],
    ]) {
      const { code: exit, stderr, stdout } = await ravand(args, root)
      expect(exit).toBe(1)
      expect(stdout).toBe('')
      expect(stderr).toContain(
        `${realpathSync(root)} is the root of a workspace (`,
      )
      expect(stderr).toContain('--dir <app folder>/src')
    }
    expect(readdirSync(root)).toEqual(before)
    // An app in the workspace, from its folder or by --dir, and the first line names it.
    const admin = join(realpathSync(root), 'apps/admin')
    const added = await ravand(
      ['add', 'panel', 'Shop', '--dir', 'apps/admin/src'],
      root,
    )
    expect(added.code).toBe(0)
    expect(added.stdout.split('\n')[0]).toBe(`Writing to ${admin}`)
    expect(readFileSync(join(admin, 'index.html'), 'utf8')).toContain('Shop')
    // Inside a pnpm workspace, no nested pnpm-workspace.yaml is written.
    expect(readdirSync(admin)).not.toContain('pnpm-workspace.yaml')
    expect((await ravand(['add', 'list', 'Orders'], admin)).code).toBe(0)
    // The app's folder without src/ is the same app.
    await ravand(['add', 'panel', '--dir', 'apps/shop'], root)
    expect(readdirSync(join(root, 'apps')).sort()).toEqual(['admin', 'shop'])
    expect(readdirSync(join(root, 'apps/shop'))).toContain('index.html')
  })

  it('writes in a single app that has a workspace file or is the root itself', async () => {
    const settings = app({
      'pnpm-workspace.yaml': 'allowBuilds:\n  esbuild: true\n',
    })
    expect((await ravand(['add', 'panel'], settings)).code).toBe(0)
    const rootApp = app({
      'package.json': '{ "workspaces": ["packages/*"] }',
      'vite.config.ts': 'export default {}',
    })
    expect((await ravand(['add', 'list', 'Orders'], rootApp)).code).toBe(0)
  })

  it('rejects --api-prefix without a value', async () => {
    const { code, stderr } = await ravand([
      'add',
      'list',
      'Customers',
      '--dry-run',
      '--api-prefix',
    ])
    expect(code).toBe(2)
    expect(stderr).toContain('--api-prefix expects a path')
  })

  it('scaffolds a starter panel for any BCP 47 locale and rejects invalid ones', async () => {
    const dir = app({})
    const added = await ravand(['add', 'panel', '--locale', 'de-DE'], dir)
    expect(added.code).toBe(0)
    expect(readFileSync(join(dir, 'index.html'), 'utf8')).toContain(
      '<html lang="de-DE" dir="ltr">',
    )
    expect(readFileSync(join(dir, 'src/routes/__root.tsx'), 'utf8')).toContain(
      '<RavandProvider locale="de-DE" strings={strings} uiStrings={uiStrings} errors={errors}>',
    )
    expect(readFileSync(join(dir, 'src/main.tsx'), 'utf8')).toContain(
      'z.locales.de()',
    )
    expect(added.stdout).toContain('uiStrings')

    const bad = await ravand(['add', 'panel', '--locale', '123', '--dry-run'])
    expect(bad.code).toBe(2)
    expect(bad.stderr).toContain('Invalid locale')
  })

  it('infers English locale from an English --title when --locale is omitted', async () => {
    const { code, stdout } = await ravand([
      'add',
      'list',
      'Vehicles',
      '--title',
      'Vehicles',
      '--dry-run',
    ])
    expect(code).toBe(0)
    expect(stdout).toContain("label: 'Search'")
    expect(stdout).not.toMatch(/\p{Script=Arabic}/u)
    expect(stdout).toContain(
      "REQUIRED (won't type-check otherwise): in src/modules/Panel/auth.ts add `| 'vehicles.read'`",
    )
  })
})
