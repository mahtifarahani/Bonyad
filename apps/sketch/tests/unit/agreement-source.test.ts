import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, expect, test } from 'vitest'

import {
  excerpt,
  findLiterals,
  jsxRangeAt,
  normaliseText,
  readTreeSync,
  safeJoin,
} from '../../server/agreement/source.ts'
import { ToolError } from '../../server/errors.ts'

const columns = `export const columns = [
  { header: 'وضعیت', Cell: ({ cell }) => <Chip label={cell.getValue()} /> },
  { header: 'تاریخ ثبت' }
];`
const example = `const Page = () => <SectionBox>
  <Button title='افزودن'>
    خط اول
    خط دوم
  </Button>
  <Typography>متن &amp; نشانه</Typography>
</SectionBox>;`
const files = { 'example.tsx': example, 'files/columns.tsx': columns }
const temporary: string[] = []
afterEach(() => {
  for (const dir of temporary.splice(0))
    rmSync(dir, { recursive: true, force: true })
})
function temp() {
  const dir = mkdtempSync(join(tmpdir(), 'sketch-source-'))
  temporary.push(dir)
  return dir
}

test('jsxRangeAt spans the element and falls back to the line when the column is off', () => {
  const col = columns.split('\n')[1].indexOf('<Chip') + 1
  expect(jsxRangeAt(columns, 2, col)).toEqual({ start: 2, end: 2 })
  expect(jsxRangeAt(columns, 2, col + 3)).toEqual({ start: 2, end: 2 })
  expect(jsxRangeAt(example, 2, 3)).toEqual({ start: 2, end: 5 })
  expect(jsxRangeAt(example, 1, 20)).toEqual({ start: 1, end: 7 })
  expect(jsxRangeAt(columns, 3, 1)).toBeNull()
  expect(jsxRangeAt(example, 100, 1)).toBeNull()
  expect(jsxRangeAt(example, 0, 1)).toBeNull()
})

test('jsxRangeAt prefers the exact opening among elements sharing a line, using UTF-16 columns', () => {
  const source = `const x = <>😀 وضعیت <Box><Chip /></Box></>;`
  const col = source.indexOf('<Chip') + 1
  expect(jsxRangeAt(source, 1, col)).toEqual({ start: 1, end: 1 })
  const nested = 'const x = <Box><Chip />\n</Box>;'
  expect(jsxRangeAt(nested, 1, nested.indexOf('<Chip') + 1)).toEqual({
    start: 1,
    end: 1,
  })
  expect(jsxRangeAt(nested, 1, 999)).toEqual({ start: 1, end: 2 })
})

test('findLiterals finds the header literal with prop header and exact splice offsets', () => {
  const hits = findLiterals(files, 'تاریخ ثبت')
  expect(hits).toEqual([
    {
      file: 'files/columns.tsx',
      line: 3,
      start: columns.indexOf("'تاریخ ثبت'"),
      end: columns.indexOf("'تاریخ ثبت'") + 11,
      kind: 'string',
      prop: 'header',
      data: false,
    },
  ])
})

test('wrapped JSX text and &amp; text match their DOM form', () => {
  const wrapped = findLiterals(files, 'خط اول خط دوم')
  expect(wrapped).toHaveLength(1)
  expect(wrapped[0]).toMatchObject({
    file: 'example.tsx',
    kind: 'jsx-text',
    data: false,
  })
  expect(example.slice(wrapped[0].start, wrapped[0].end)).toBe(
    '\n    خط اول\n    خط دوم\n  ',
  )
  const entity = findLiterals(files, 'متن & نشانه')
  expect(entity).toHaveLength(1)
  expect(example.slice(entity[0].start, entity[0].end)).toBe('متن &amp; نشانه')
})

test('attribute literals retain their kind, prop and quotes; expression literals retain string kind', () => {
  const source = `<Box title="A &amp; B" label={'نام'} hint={\`توضیح\`} />`
  const input = { 'example.tsx': source }
  const attr = findLiterals(input, 'A & B')
  expect(attr).toHaveLength(1)
  expect(attr[0]).toMatchObject({ kind: 'jsx-attr', prop: 'title', line: 1 })
  expect(source.slice(attr[0].start, attr[0].end)).toBe('"A &amp; B"')
  expect(findLiterals(input, 'نام')[0]).toMatchObject({
    kind: 'string',
    prop: 'label',
  })
  expect(findLiterals(input, 'توضیح')[0]).toMatchObject({
    kind: 'string',
    prop: 'hint',
  })
})

test('a mock-api value is a data hit, without hiding an ordinary matching literal', () => {
  const hits = findLiterals(
    {
      'files/mock-api.ts': `export const rows = [{ name: 'مشتری یکتا' }];`,
      'files/other.ts': `export const title = 'مشتری یکتا';`,
    },
    'مشتری یکتا',
  )
  expect(hits.map(({ file, data }) => ({ file, data }))).toEqual([
    { file: 'files/mock-api.ts', data: true },
    { file: 'files/other.ts', data: false },
  ])
})

test('templates with interpolation, imports, exports, types, property names and strict comparisons are skipped', () => {
  const source = [
    `import { 'skip' as alias } from 'skip';`,
    `export { alias } from 'skip';`,
    `const module = import('skip');`,
    `const property = object['skip'];`,
    `type X = 'skip' | { 'skip': 'skip' };`,
    `interface Y { 'skip': string; value: 'skip' }`,
    `const a = { 'skip': 1, ['skip']: 2 };`,
    `const b = value === 'skip'; const c = 'skip' !== value;`,
    `const d = value === ('skip');`,
    'const e = `skip${value}`;',
    `const visible = ['keep', \`keep\`];`,
  ].join('\n')
  expect(findLiterals({ 'example.tsx': source }, 'skip')).toEqual([])
  expect(findLiterals({ 'example.tsx': source }, 'keep')).toHaveLength(2)
})

test('normaliseText decodes named and numeric entities and joins trimmed non-empty lines', () => {
  expect(normaliseText(' \n  خط اول\n\n خط دوم  \n')).toBe('خط اول خط دوم')
  expect(
    normaliseText('&amp; &lt; &gt; &quot; &#39; &nbsp; &#1575; &#x1F600;'),
  ).toBe('& < > " \' \u00a0 ا 😀')
  expect(normaliseText('x &unknown; &#99999999;')).toBe(
    'x &unknown; &#99999999;',
  )
})

test('safeJoin refuses traversal, absolute paths, NUL and empty paths', () => {
  const root = temp()
  expect(safeJoin(root, 'files/a.tsx')).toBe(join(root, 'files/a.tsx'))
  for (const path of [
    '../x',
    'files/../x',
    '/tmp/x',
    'a\0b',
    '',
    'files\\..\\x',
    'C:\\x',
  ])
    expect(() => safeJoin(root, path)).toThrow(ToolError)
})

test('safeJoin refuses an existing or not-yet-created path through an escaping symlink', () => {
  const root = temp()
  const outside = temp()
  writeFileSync(join(outside, 'x.ts'), 'secret')
  symlinkSync(outside, join(root, 'link'))
  expect(() => safeJoin(root, 'link/x.ts')).toThrow(ToolError)
  expect(() => safeJoin(root, 'link/new/x.ts')).toThrow(ToolError)
})

test('readTreeSync reads only regular TS and TSX files with relative paths', () => {
  const root = temp()
  mkdirSync(join(root, 'files'))
  writeFileSync(join(root, 'example.tsx'), '<Box />')
  writeFileSync(join(root, 'files/mock-api.ts'), 'export const rows = [];')
  writeFileSync(join(root, 'files/ignore.json'), '{}')
  const outside = temp()
  writeFileSync(join(outside, 'secret.ts'), 'secret')
  symlinkSync(outside, join(root, 'external'))
  symlinkSync(join(outside, 'secret.ts'), join(root, 'link.ts'))
  expect(readTreeSync(root)).toEqual({
    'example.tsx': '<Box />',
    'files/mock-api.ts': 'export const rows = [];',
  })
})

test('the selection fixture resolves its columns, wrapped text, entities and mock data', () => {
  const fixture = readTreeSync(
    join(import.meta.dirname, '../fixtures/selection'),
  )
  const source = fixture['files/columns.tsx']
  const lines = source.split('\n')
  const line =
    lines.findIndex((text) => text.includes("header: 'وضعیت', cell:")) + 1
  const col = lines[line - 1].indexOf('<Badge') + 1
  expect(jsxRangeAt(source, line, col)).toEqual({ start: line, end: line })
  expect(jsxRangeAt(source, line, col + 3)).toEqual({ start: line, end: line })
  expect(findLiterals(fixture, 'تاریخ ثبت')).toEqual([
    expect.objectContaining({
      file: 'files/columns.tsx',
      kind: 'jsx-attr',
      prop: 'title',
      data: false,
    }),
  ])
  expect(findLiterals(fixture, 'این متن در دو خط نوشته شده است')).toEqual([
    expect.objectContaining({
      file: 'example.tsx',
      kind: 'jsx-text',
      data: false,
    }),
  ])
  expect(findLiterals(fixture, 'نام & توضیحات')).toEqual([
    expect.objectContaining({
      file: 'example.tsx',
      kind: 'jsx-text',
      data: false,
    }),
  ])
  expect(findLiterals(fixture, 'نام یکتای آزمایشی')).toEqual([
    expect.objectContaining({
      file: 'files/mock-api.ts',
      kind: 'string',
      data: true,
    }),
  ])
})

test('excerpt numbers and clips lines at both ends, defaulting to seven lines of context', () => {
  const source = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`).join(
    '\n',
  )
  expect(excerpt(source, 2, 1)).toBe('1: line 1\n2: line 2\n3: line 3')
  expect(excerpt(source, 20, 1)).toBe('19: line 19\n20: line 20')
  expect(excerpt(source, 10).split('\n')).toHaveLength(15)
})
