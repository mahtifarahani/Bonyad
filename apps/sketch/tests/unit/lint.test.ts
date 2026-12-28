import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, expect, test } from 'vitest'

import { lintDemo, lintSources } from '../../server/lint/lint.ts'
import { SCAFFOLD_DIR } from '../../server/paths.ts'

const lint = (source: string, path = 'files/modules/X/X.tsx') =>
  lintSources([{ path, source }])
const MINI = '<MiniPanel routes={routes} />'

test('example.tsx must render MiniPanel', () => {
  expect(lint('export default () => <div />', 'example.tsx')).toEqual([
    expect.stringContaining('example.tsx: must render <MiniPanel>'),
  ])
  expect(lint(`export default () => ${MINI}`, 'example.tsx')).toEqual([])
})

test('hard-coded and palette colours, status tokens and physical classes are flagged', () => {
  expect(lint('const a = <div className="bg-[#ff9800] p-1" />;')).toEqual([
    expect.stringContaining("hard-coded colour '#ff9800'"),
  ])
  expect(
    lint("const a = <div style={{ border: '1px solid rgba(0,0,0,.2)' }} />;"),
  ).toHaveLength(1)
  expect(lint('const a = <div className="text-emerald-600" />;')).toEqual([
    expect.stringContaining("palette colour 'text-emerald-600'"),
  ])
  expect(lint('const a = <div className="bg-danger" />;')).toEqual([
    expect.stringContaining('the status colours are success'),
  ])
  expect(lint('const a = <div className="ml-2 pr-4 text-left" />;')).toEqual([
    expect.stringContaining(
      "physical class 'ml-2'; RTL and LTR: use the logical one (ms-…)",
    ),
    expect.stringContaining(
      "physical class 'pr-4'; RTL and LTR: use the logical one (pe-…)",
    ),
    expect.stringContaining(
      "physical class 'text-left'; RTL and LTR: use the logical one (text-start-…)",
    ),
  ])
  expect(
    lint(
      'const a = <div className="ms-2 pe-4 text-start bg-primary text-muted-foreground border-destructive" />;\nconst b = <p>#123 order</p>;',
    ),
  ).toEqual([])
})

test('ui components are imported one by one from @bonyad/ui', () => {
  expect(lint("import { Button } from '@bonyad/ui';")).toEqual([
    expect.stringContaining("'@bonyad/ui/<name>'"),
  ])
  expect(lint("import { Button } from '@/components/ui/button';")).toHaveLength(
    1,
  )
  expect(lint("import { Button } from '@bonyad/ui/button';")).toEqual([])
})

let temp: string | undefined
afterEach(() => temp && rmSync(temp, { recursive: true, force: true }))
function demo(files: Record<string, string>) {
  temp = mkdtempSync(join(tmpdir(), 'sketch-lint-'))
  for (const [path, source] of Object.entries(files)) {
    mkdirSync(dirname(join(temp, path)), { recursive: true })
    writeFileSync(join(temp, path), source)
  }
  return temp
}

test('the scaffold passes the design lint', async () => {
  expect(await lintDemo(SCAFFOLD_DIR)).toEqual([])
})

test('icon lint covers TS and TSX files and names invented Tabler icons', async () => {
  const dir = demo({
    'files/modules/X/Page.tsx':
      "import { IconEditOutlined as E } from '@tabler/icons-react';",
    'files/routes.ts':
      "import { IconInfoOutlined } from '@tabler/icons-react';",
  })
  const errors = await lintDemo(dir)
  expect(errors).toContain(
    "design: files/modules/X/Page.tsx: icon 'IconEditOutlined' is not in @tabler/icons-react; pick an existing Icon… name.",
  )
  expect(errors).toContain(
    "design: files/routes.ts: icon 'IconInfoOutlined' is not in @tabler/icons-react; pick an existing Icon… name.",
  )
})

test('ravand check runs on files/', async () => {
  const dir = demo({
    'files/modules/X/Page.tsx': "import { IconX } from 'lucide-react';",
  })
  expect(await lintDemo(dir)).toEqual(
    expect.arrayContaining([
      expect.stringMatching(
        /^design: files\/modules\/X\/Page\.tsx:1: \[icons\]/,
      ),
    ]),
  )
})

test('ravand check knows the panel locale from example.tsx', async () => {
  const digits = async (locale: string) =>
    (
      await lintDemo(
        demo({
          'example.tsx': `<MiniPanel routes={routes}${locale} />`,
          'files/modules/A/components/T/T.tsx':
            'export const T = () => <b>{patient.phone}</b>',
        }),
      )
    ).filter((error) => error.includes('[cell-digits]')).length
  expect(await digits('')).toBe(1)
  expect(await digits(' locale="en"')).toBe(0)
})

test('the finished fixture demo passes every lint', async () => {
  const { APP_ROOT } = await import('../../server/paths.ts')
  expect(await lintDemo(join(APP_ROOT, 'tests/fixtures/build'))).toEqual([])
})

test('relative CSS and asset imports resolve against all demo files, while absent files fail', async () => {
  const dir = demo({
    'files/Page.tsx':
      "import './page.css'; import image from './image.svg'; import './missing';",
    'files/page.css': '.page {}',
    'files/image.svg': '<svg />',
  })
  expect(await lintDemo(dir)).toEqual([
    expect.stringContaining("import './missing'"),
  ])
})
