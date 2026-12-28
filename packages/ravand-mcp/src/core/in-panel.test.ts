import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { check } from './check.js'
import {
  panelNotesLeft,
  panelRouting,
  type PanelScaffoldResult,
  scaffoldInApp,
} from './in-panel.js'
import { packageManager } from './package-manager.js'
import { scaffold, type ScaffoldOptions } from './scaffold.js'

const dirs: string[] = []
afterEach(() =>
  dirs
    .splice(0)
    .forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

const write = (src: string, path: string, code: string) => {
  mkdirSync(dirname(join(src, path)), { recursive: true })
  writeFileSync(join(src, path), code)
}
function panel(options: Partial<ScaffoldOptions> = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'ravand-in-panel-'))
  dirs.push(dir)
  const src = join(dir, 'src')
  for (const { path, code } of scaffold({ kinds: ['panel'], ...options }).files)
    write(src, path, code)
  return src
}
const add = (
  src: string,
  feature: string,
  kinds: ScaffoldOptions['kinds'] = ['list', 'form'],
) => scaffoldInApp({ feature, kinds }, src)
const save = (src: string, { files, edits }: PanelScaffoldResult) =>
  [...files, ...edits].forEach(({ path, code }) => write(src, path, code))
const read = (src: string, path: string) =>
  readFileSync(join(src, path), 'utf8')

describe('panelRouting', () => {
  it('reads how the panel declares its routes', () => {
    expect(panelRouting(panel({ routing: 'file' }))).toBe('file')
    const code = panel({ routing: 'code' })
    expect(panelRouting(code)).toBe('code')
    // File routes somebody added by mistake don't make it file-routed.
    write(code, 'routes/(app)/x/index.tsx', 'createFileRoute("/(app)/x/")')
    expect(panelRouting(code)).toBe('code')
    // The generated tree, in a folder of its own.
    const own = panel({ routing: 'code' })
    write(own, 'router.ts', "import { routeTree } from './gen/routeTree.gen'\n")
    expect(panelRouting(own)).toBe('file')
    expect(panelRouting(join(own, 'nowhere'))).toBeUndefined()
  })
})

describe('scaffoldInApp', () => {
  it('takes language, routing and layout from the panel, unless told', () => {
    const src = panel({ locale: 'fa', routing: 'code', layout: '(admin)' })
    const { files, notes } = add(src, 'Orders')
    const paths = files.map(({ path }) => path)
    expect(paths).toContain('modules/Orders/routes.tsx')
    expect(paths).toContain('mocks/handlers/orders.ts')
    expect(paths.some((path) => path.startsWith('routes/'))).toBe(false)
    const all = files.map(({ code }) => code).join('\n')
    expect(all).toContain("'/(admin)/orders/'")
    expect(all).toContain('جستجو')
    expect(notes.join('\n')).not.toMatch(/REQUIRED|trailingSlash|assumes/)

    const file = scaffoldInApp(
      { feature: 'Orders', kinds: ['list'], routing: 'file', locale: 'en' },
      src,
    )
    expect(file.files.map(({ path }) => path)).toContain(
      'routes/(app)/orders/index.tsx',
    )
  })

  it('adds the permissions and the routes, one feature after another', () => {
    const src = panel({ routing: 'code' })
    save(src, add(src, 'Orders'))
    save(src, add(src, 'Invoices', ['list']))
    const last = add(src, 'Customers')
    save(src, last)
    const auth = read(src, 'modules/Panel/auth.ts')
    const names = [
      'dashboard.read',
      'orders.read',
      'orders.write',
      'invoices.read',
      'customers.read',
      'customers.write',
    ]
    expect(auth).toContain(
      `export type Permission =\n${names.map((name) => `  | '${name}'`).join('\n')}\n\n`,
    )
    expect(auth).toContain(
      `new Set<Permission>([\n${names.map((name) => `  '${name}',\n`).join('')}])`,
    )
    const router = read(src, 'router.ts')
    expect(router).toContain(
      "import { customersRoutes } from '@/modules/Customers/routes'\n",
    )
    expect(router).toMatch(
      /panelRoute\.addChildren\(\[\s*dashboardRoute,\s*ordersRoutes,\s*invoicesRoutes,\s*customersRoutes,?\s*\]\)/,
    )
    expect(last.edits.map(({ summary }) => summary)).toEqual([
      "added 'customers.read' and 'customers.write' to Permission and granted them",
      "added customersRoutes to panelRoute's children",
    ])
    // Again: nothing to change, and nothing left to say.
    const again = add(src, 'Customers')
    expect(again.edits).toEqual([])
    expect(again.notes.join('\n')).not.toContain('REQUIRED')
  })

  it.each([
    [
      'a type beside the names',
      "export type Permission = 'dashboard.read' | Extra",
    ],
    [
      'a comment between the names',
      "export type Permission =\n  | 'dashboard.read' // home\n  | 'team.read'",
    ],
    [
      'a list elsewhere',
      'export type Permission = (typeof PERMISSIONS)[number]',
    ],
  ])('leaves auth.ts alone and says what to paste: %s', (_, union) => {
    const src = panel()
    const path = 'modules/Panel/auth.ts'
    write(
      src,
      path,
      read(src, path).replace(
        "export type Permission = 'dashboard.read'",
        () => union,
      ),
    )
    const { edits, notes } = add(src, 'Orders')
    expect(edits).toEqual([])
    expect(notes[0]).toMatch(/^REQUIRED/)
    expect(notes[0]).toContain("`| 'orders.read' | 'orders.write'`")
    expect(notes[0]).toContain("`'orders.read', 'orders.write'`")
  })

  it('leaves permissions given by role alone', () => {
    const src = panel()
    write(
      src,
      'modules/Panel/auth.ts',
      "export type Permission = 'a.read'\nconst roles = { admin: new Set<Permission>(['a.read']) }\n",
    )
    expect(add(src, 'Orders').edits).toEqual([])
  })

  it('leaves a router of another shape alone and says what to paste', () => {
    const src = panel({ routing: 'code' })
    write(
      src,
      'router.ts',
      read(src, 'router.ts').replace('[dashboardRoute]', '[...featureRoutes]'),
    )
    const { edits, notes } = add(src, 'Orders')
    expect(edits.map(({ path }) => path)).toEqual(['modules/Panel/auth.ts'])
    expect(notes[0]).toContain(
      "import { ordersRoutes } from '@/modules/Orders/routes'",
    )
  })

  it('writes no mock handler when the app has no mocks', () => {
    const src = panel()
    rmSync(join(src, 'mocks'), { recursive: true })
    expect(
      add(src, 'Orders').files.filter(({ path }) => path.includes('mocks')),
    ).toEqual([])
  })
})

describe('panelNotesLeft', () => {
  it('says only what is still to do', () => {
    const src = panel()
    const result = scaffold({ kinds: ['panel'] })
    const notes = (kept: string[] = []) =>
      panelNotesLeft(result, src, kept).join('\n')
    expect(notes()).toContain('msw init')
    expect(notes()).not.toContain('are kept')
    expect(notes(['../index.html'])).toContain('are kept')
    expect(notes()).toContain('pnpm add @bonyad/ui')

    write(src, '../public/mockServiceWorker.js', '')
    write(
      src,
      '../package.json',
      JSON.stringify({ dependencies: { '@bonyad/ui': '1', zod: '4' } }),
    )
    expect(notes()).not.toContain('msw init')
    expect(notes()).toContain('`pnpm add @bonyad/ravand react ')
    expect(notes()).not.toMatch(/ zod/)
  })
})

describe('package manager', () => {
  it.each([
    ['package-lock.json', 'npx msw init', 'npm install -D '],
    ['yarn.lock', 'yarn msw init', 'yarn add -D '],
    ['bun.lock', 'bunx msw init', 'bun add -d '],
    ['pnpm-lock.yaml', 'pnpm exec msw init', 'pnpm add -D '],
  ])('prints commands that run with a %s', (lock, init, install) => {
    const src = panel()
    write(src, `../${lock}`, '')
    const result = scaffoldInApp({ kinds: ['panel'] }, src)
    const notes = panelNotesLeft(result, src, []).join('\n')
    expect(notes).toContain(init)
    expect(notes).toContain(install)
    const browser = result.files.find(({ path }) => path === 'mocks/browser.ts')
    expect(browser!.code).toContain(init)
    // `ravand check` says the same.
    expect(
      check(src).problems.find(({ rule }) => rule === 'mock-worker')!.fix,
    ).toContain(init)
  })

  it('goes by packageManager before a lockfile, also above the app', () => {
    const src = panel()
    write(src, '../apps/web/package.json', '{}')
    write(src, '../package.json', '{ "packageManager": "yarn@4.1.0" }')
    write(src, '../package-lock.json', '')
    expect(packageManager(join(src, '../apps/web'))).toBe('yarn')
  })

  it('writes a short AGENTS.md for a new panel and only merges the marked block when one exists', () => {
    const fresh = mkdtempSync(join(tmpdir(), 'ravand-agents-'))
    dirs.push(fresh)
    const src = join(fresh, 'src')
    write(src, '../package.json', '{}')

    // 1. Fresh panel: creates AGENTS.md under 40 lines with marked block.
    const created = scaffoldInApp(
      { kinds: ['panel'], title: 'Clinic', locale: 'fa-IR' },
      src,
    )
    const agents = created.files.find((f) => f.path === '../AGENTS.md')
    expect(agents).toBeDefined()
    expect(agents!.code.trim().split('\n').length).toBeLessThanOrEqual(40)
    expect(agents!.code).toContain('<!-- bonyad:start -->')
    expect(agents!.code).toContain('<!-- bonyad:end -->')
    expect(agents!.code).toContain('ravand check')
    expect(agents!.code).toContain('bonyad-ui doctor')
    expect(created.edits).toEqual([])

    // 2. Existing AGENTS.md without markers: appends only the marked block, keeps user text.
    write(src, '../AGENTS.md', '# My custom rules\n\nKeep this untouched.\n')
    const appended = scaffoldInApp(
      { kinds: ['panel'], title: 'Clinic', locale: 'fa-IR' },
      src,
    )
    expect(appended.files.some((f) => f.path === '../AGENTS.md')).toBe(false)
    expect(appended.edits).toHaveLength(1)
    expect(appended.edits[0]!.path).toBe('../AGENTS.md')
    expect(appended.edits[0]!.summary).toBe('added the Bonyad block')
    expect(appended.edits[0]!.code).toContain('# My custom rules')
    expect(appended.edits[0]!.code).toContain('Keep this untouched.')
    expect(appended.edits[0]!.code).toContain('<!-- bonyad:start -->')

    // 3. Existing AGENTS.md with stale marked block: refreshes only the block, keeps surrounding text.
    write(
      src,
      '../AGENTS.md',
      'Before\n\n<!-- bonyad:start -->\nold content\n<!-- bonyad:end -->\n\nAfter\n',
    )
    const refreshed = scaffoldInApp(
      { kinds: ['panel'], title: 'Clinic', locale: 'fa-IR' },
      src,
    )
    expect(refreshed.edits).toHaveLength(1)
    expect(refreshed.edits[0]!.summary).toBe('refreshed the Bonyad block')
    expect(refreshed.edits[0]!.code).toMatch(/^Before\n\n<!-- bonyad:start -->/)
    expect(refreshed.edits[0]!.code).toMatch(/<!-- bonyad:end -->\n\nAfter\n$/)
    expect(refreshed.edits[0]!.code).not.toContain('old content')

    // 4. Already up-to-date marked block: no edit.
    write(src, '../AGENTS.md', refreshed.edits[0]!.code)
    const noop = scaffoldInApp(
      { kinds: ['panel'], title: 'Clinic', locale: 'fa-IR' },
      src,
    )
    expect(noop.edits).toEqual([])
  })
})
