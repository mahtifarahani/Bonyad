import { describe, expect, it } from 'vitest'

import {
  closestSubpath,
  lintUiSource,
  stripComments,
  stripCssComments,
} from './lint.js'

const valid = new Set(['button', 'dialog', 'direction', 'date-picker'])
const lint = (
  source: string,
  options: Parameters<typeof lintUiSource>[2] = {},
  file = 'src/App.tsx',
) => lintUiSource(file, source, { validComponents: valid, ...options })
const checks = (source: string, options?: Parameters<typeof lintUiSource>[2]) =>
  lint(source, options).map((i) => `${i.level}:${i.check}:${i.line}`)

describe('stripComments', () => {
  it('blanks comments and keeps offsets, strings, templates and regexes', () => {
    const source = [
      "const a = 'http://x' // bg-red-500",
      '/* ml-2',
      '   text-left */ const b = `${c /* zq */} // not a comment`',
      'const r = /\\/\\/ [\'"]/g // gone',
    ].join('\n')
    const out = stripComments(source)
    expect(out).toHaveLength(source.length)
    expect(out.split('\n')).toHaveLength(4)
    expect(out).not.toMatch(/bg-red-500|ml-2|text-left|gone|zq/)
    expect(out).toContain("'http://x'")
    expect(out).toContain('// not a comment`')
    expect(out).toContain('/\\/\\/ [\'"]/g')
  })

  it('blanks CSS comments', () => {
    const out = stripCssComments("/* @import 'tailwindcss'; */\n@import 'x';")
    expect(out).not.toContain('tailwindcss')
    expect(out).toContain("\n@import 'x';")
  })
})

describe('lintUiSource', () => {
  it('ignores commented-out code', () => {
    expect(
      lint(
        '// import { Button } from \'@bonyad/ui\'\n/* <div className="bg-red-500 ml-2" /> */\nexport {}',
      ),
    ).toEqual([])
  })

  it('checks @bonyad/ui imports with a line and a fix', () => {
    const issues = lint(
      [
        "import { Button } from '@bonyad/ui'",
        "import { X } from '@bonyad/ui/src/components/ui/button'",
        "import { Dialog } from '@bonyad/ui/dialgo'",
        "import { formatDate } from '@bonyad/ui/lib/persian'",
        "import '@bonyad/ui/styles.css'",
        "import { DatePicker } from '@bonyad/ui/date-picker'",
        "const Lazy = import('@bonyad/ui/nothing-like-this-at-all')",
      ].join('\n'),
    )
    expect(issues.map((i) => [i.check, i.line])).toEqual([
      ['imports', 1],
      ['imports', 2],
      ['imports', 3],
      ['imports', 7],
    ])
    expect(issues[0]!.message).toContain("'@bonyad/ui/<name>'")
    expect(issues[2]!.fix).toBe('Did you mean @bonyad/ui/dialog?')
    expect(issues[3]!.fix).toContain('ui_find_component')
  })

  it('skips the subpath check without validComponents', () => {
    expect(
      lintUiSource('a.tsx', "import { A } from '@bonyad/ui/whatever'"),
    ).toEqual([])
  })

  it('reports asChild only where @bonyad/ui is used', () => {
    const issues = lint(
      "import { Button } from '@bonyad/ui/button'\nexport const A = () => <Button asChild><a /></Button>",
    )
    expect(issues).toEqual([
      expect.objectContaining({
        level: 'error',
        check: 'base-ui',
        line: 2,
        fix: expect.stringContaining('render={<Link ... />}'),
      }),
    ])
    expect(lint('export const A = () => <Slot asChild />')).toEqual([])
  })

  it('reports lucide-react and class helpers', () => {
    expect(
      checks(
        "import { Plus } from 'lucide-react'\nimport { cva } from 'class-variance-authority'\nimport { cn } from '@/lib/utils'",
      ),
    ).toEqual(['error:icons:1', 'warn:class-utils:2', 'warn:class-utils:3'])
    expect(lint("import clsx from 'clsx'", { isCopiedUi: true })).toEqual([])
  })

  it('reports physical classes with the logical replacement', () => {
    const issues = lint(
      'export const A = () => <div className="ml-2 -mr-1 pr-4 border-l-2 rounded-r-md text-left right-0" />',
    )
    expect(issues.map((i) => i.fix?.split(' ')[1])).toEqual([
      'ms-2',
      '-me-1',
      'pe-4',
      'border-s-2',
      'rounded-e-md',
      'text-start',
      'end-0',
    ])
    expect(issues.every((i) => i.level === 'warn' && i.check === 'rtl')).toBe(
      true,
    )
    expect(
      lint('<div className="ms-2 pe-4 start-0 text-start border-s" />'),
    ).toEqual([])
  })

  it('reports colours only in code, palette classes and status tokens', () => {
    expect(
      checks(
        [
          '<div className="bg-[#ff9800]" />',
          "<div style={{ color: 'rgba(0,0,0,.2)' }} />",
          '<div className="text-emerald-600 bg-success" />',
          '<a href="#top">#123 order</a>',
          '<div style={{ fill: \'hsl(var(--chart-1))\' }} className="bg-primary text-muted-foreground" />',
        ].join('\n'),
      ),
    ).toEqual(['warn:theme:1', 'warn:theme:2', 'warn:theme:3', 'warn:theme:3'])
  })

  it('makes rtl and theme errors in strict mode', () => {
    expect(
      checks('<div className="ml-2 bg-red-500" />', { strictColours: true }),
    ).toEqual(['error:rtl:1', 'error:theme:1'])
  })

  it('ignores non-code files', () => {
    expect(lint('bg-red-500', {}, 'README.md')).toEqual([])
  })
})

describe('closestSubpath', () => {
  it('finds typos and prefixes, and nothing for unrelated names', () => {
    expect(closestSubpath('buton', valid)).toBe('button')
    expect(closestSubpath('datepicker', valid)).toBe('date-picker')
    expect(closestSubpath('zzzzzzzzzz', valid)).toBeUndefined()
  })
})
