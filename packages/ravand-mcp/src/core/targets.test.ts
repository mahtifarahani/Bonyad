import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterAll, describe, expect, it } from 'vitest'

import { check } from './check.js'
import { resolveCheckTargets } from './targets.js'

const dirs: string[] = []
afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

/** An app folder (with package.json and src/) holding two feature modules. */
function app() {
  const dir = mkdtempSync(join(tmpdir(), 'ravand-targets-'))
  dirs.push(dir)
  const files: Record<string, string> = {
    'package.json': '{}\n',
    'src/main.tsx': 'export {}\n',
    'src/modules/API/client.ts': 'export const request = () => fetch("/")\n',
    'src/modules/Users/api.ts':
      "import { request } from '@/modules/API/client'\nexport const users = () => request()\n",
    'src/modules/Users/ListPage.tsx': 'export function UsersListPage() {}\n',
    'src/modules/Groups/api.ts':
      "import { request } from '@/modules/API/client'\nexport const groups = () => request()\n",
    'src/modules/Groups/ListPage.tsx': 'export function GroupsListPage() {}\n',
  }
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), code)
  }
  return dir
}

const run = (paths: string[], cwd: string) => {
  const { srcDir, files } = resolveCheckTargets(paths, cwd)
  return check(srcDir, files)
}

describe('resolveCheckTargets', () => {
  it('checks the whole app from the app, its src/ or no path', () => {
    const dir = app()
    const src = join(dir, 'src')
    expect(resolveCheckTargets([], dir)).toEqual({ srcDir: src })
    expect(resolveCheckTargets(['.'], dir)).toEqual({ srcDir: src })
    expect(resolveCheckTargets([dir], '/')).toEqual({ srcDir: src })
    expect(resolveCheckTargets(['src'], dir)).toEqual({ srcDir: src })
    expect(resolveCheckTargets([], src)).toEqual({ srcDir: src })
    expect(run([dir], '/').files).toBe(6)
  })

  it('finds src/ above one subfolder, so api.ts keeps its module path', () => {
    const dir = app()
    expect(resolveCheckTargets(['src/modules/Users'], dir)).toEqual({
      srcDir: join(dir, 'src'),
      files: ['modules/Users'],
    })
    const result = run(['src/modules/Users'], dir)
    expect(result.files).toBe(2)
    expect(result.problems).toEqual([])
    // From inside the folder too.
    expect(run([], join(dir, 'src/modules/Users')).problems).toEqual([])
  })

  it('checks every path given, not only the first', () => {
    const dir = app()
    expect(
      resolveCheckTargets(['src/modules/Users', 'src/modules/Groups/'], dir),
    ).toEqual({
      srcDir: join(dir, 'src'),
      files: ['modules/Users', 'modules/Groups'],
    })
    const result = run(['src/modules/Users', 'src/modules/Groups'], dir)
    expect(result.files).toBe(4)
    expect(result.problems).toEqual([])
  })

  it('accepts individual files', () => {
    const dir = app()
    const result = run(
      ['src/modules/Users/api.ts', 'src/modules/Groups/ListPage.tsx'],
      dir,
    )
    expect(result.files).toBe(2)
    expect(result.problems).toEqual([])
    expect(run(['ListPage.tsx'], join(dir, 'src/modules/Users')).files).toBe(1)
  })

  it('still reports problems in the selected files', () => {
    const dir = app()
    writeFileSync(
      join(dir, 'src/modules/Groups/ListPage.tsx'),
      'export function GroupsListPage() { return fetch("/x") }\n',
    )
    expect(
      run(['src/modules/Users', 'src/modules/Groups'], dir).problems.map(
        (p) => `${p.rule} ${p.file}`,
      ),
    ).toEqual(['http-client modules/Groups/ListPage.tsx'])
    expect(run(['src/modules/Users'], dir).problems).toEqual([])
  })

  it('checks a folder with the whole app when one path is the app', () => {
    const dir = app()
    expect(resolveCheckTargets(['src/modules/Users', '.'], dir)).toEqual({
      srcDir: join(dir, 'src'),
    })
  })

  it('uses a package app/ folder as the source root', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ravand-targets-'))
    dirs.push(dir)
    mkdirSync(join(dir, 'app/modules/Users'), { recursive: true })
    writeFileSync(join(dir, 'package.json'), '{}\n')
    writeFileSync(join(dir, 'app/modules/Users/api.ts'), 'export {}\n')
    expect(resolveCheckTargets(['app/modules/Users'], dir)).toEqual({
      srcDir: join(dir, 'app'),
      files: ['modules/Users'],
    })
  })

  it('rejects missing paths and paths from two apps', () => {
    const one = app()
    const two = app()
    expect(() => resolveCheckTargets(['src/nope'], one)).toThrow(
      /Path not found: "src\/nope"/,
    )
    expect(() =>
      resolveCheckTargets(
        [join(one, 'src/modules/Users'), join(two, 'src/modules/Users')],
        '/',
      ),
    ).toThrow(/check one app at a time/)
  })
})
