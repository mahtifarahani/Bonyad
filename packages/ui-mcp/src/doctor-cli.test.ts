import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { runCli, USAGE } from './doctor-cli.js'
import { stripComments } from './lint.js'

const dirs: string[] = []
afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

function app(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'bonyad-ui-cli-'))
  dirs.push(dir)
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), code)
  }
  return dir
}

const pkg = JSON.stringify({
  dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
  devDependencies: { '@tailwindcss/vite': '^4' },
})
const clean = {
  'package.json': pkg,
  'index.html': '<html lang="fa" dir="rtl"><body></body></html>',
  'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
  'src/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nimport { LocaleProvider } from '@bonyad/ui/locale'\nexport const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`,
}

function run(args: string[], cwd = process.cwd()) {
  let stdout = ''
  let stderr = ''
  const code = runCli(args, {
    stdout: (text) => (stdout += `${text}\n`),
    stderr: (text) => (stderr += `${text}\n`),
    cwd,
  })
  return { code, stdout, stderr }
}

describe('bonyad-ui', () => {
  it('prints help with exit code 0', () => {
    for (const args of [['--help'], ['-h'], ['doctor', '--help']]) {
      const res = run(args)
      expect(res.code).toBe(0)
      expect(res.stdout).toBe(`${USAGE}\n`)
      expect(res.stderr).toBe('')
    }
  })

  it('fails a bad command line with exit code 2 and the usage', () => {
    for (const args of [
      [],
      ['check'],
      ['doctor', '.', 'extra'],
      ['doctor', '--src-dir'],
      ['doctor', '--nope'],
    ]) {
      const res = run(args)
      expect(res.code).toBe(2)
      expect(res.stdout).toBe('')
      expect(res.stderr).toContain('Usage:')
    }
  })

  it('checks the current folder, or the one given, and exits 0 when clean', () => {
    const dir = app(clean)
    for (const res of [run(['doctor'], dir), run(['doctor', dir])]) {
      expect(res.code).toBe(0)
      expect(res.stdout).toContain('✓ [providers]')
      expect(res.stdout).toContain('0 error(s), 0 warning(s)')
    }
    // Warnings alone do not fail.
    const warn = app({
      ...clean,
      'src/Page.tsx': `export const P = () => <p className="ml-2" />\n`,
    })
    const res = run(['doctor', warn])
    expect(res.code).toBe(0)
    expect(res.stdout).toContain(
      "! [rtl] src/Page.tsx:1: physical class 'ml-2'",
    )
  })

  it('exits 1 with errors, as text or JSON', () => {
    const dir = app({
      ...clean,
      'src/Page.tsx': `import { Button } from '@bonyad/ui'\nexport const P = () => <p className="ml-2" />\n`,
    })
    const text = run(['doctor', dir])
    expect(text.code).toBe(1)
    expect(text.stdout).toContain('✗ [imports] src/Page.tsx:1:')
    expect(text.stdout).toContain('1 error(s), 1 warning(s)')

    const json = run(['doctor', dir, '--json'])
    expect(json.code).toBe(1)
    const parsed = JSON.parse(json.stdout) as {
      errors: number
      warnings: number
      findings: { level: string; check: string; file?: string }[]
    }
    expect(parsed).toMatchObject({ errors: 1, warnings: 1 })
    expect(parsed.findings).toContainEqual(
      expect.objectContaining({
        level: 'error',
        check: 'imports',
        file: 'src/Page.tsx',
      }),
    )
  })

  it('takes --src-dir and --file', () => {
    const dir = app({
      'package.json': pkg,
      'app/app.css': `@import '@bonyad/ui/styles.css';\n`,
      'app/root.tsx': `export default () => <html lang="fa" dir="rtl"><body><DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider></body></html>\n`,
      'app/Bad.tsx': `import { Plus } from 'lucide-react'\n`,
      'client/package.json': pkg,
    })
    // app/ is found by itself, and named with either flag form.
    for (const args of [
      ['doctor', dir],
      ['doctor', dir, '--src-dir', 'app'],
      ['doctor', `--src-dir=app`, dir],
    ]) {
      const res = run(args)
      expect(res.code).toBe(1)
      expect(res.stdout).toContain('✓ [source] checking app/')
      expect(res.stdout).toContain('✗ [icons] app/Bad.tsx:1:')
    }
    // --file paths are relative to where the command runs.
    const only = run(['doctor', '.', '--file', 'app/root.tsx'], dir)
    expect(only.code).toBe(0)
    expect(only.stdout).not.toContain('[icons]')

    const missing = run(['doctor', dir, '--src-dir', 'web', '--json'])
    expect(missing.code).toBe(1)
    expect(JSON.parse(missing.stdout).findings).toContainEqual(
      expect.objectContaining({ level: 'error', check: 'source' }),
    )
  })

  it('sets process.exitCode instead of exiting, so long output on a pipe is not cut off', () => {
    const bin = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'cli.ts'),
      'utf8',
    )
    expect(bin.startsWith('#!/usr/bin/env node\n')).toBe(true)
    expect(bin).toContain('process.exitCode = runCli(')
    expect(stripComments(bin)).not.toMatch(/process\.exit\(/)
  })
})
