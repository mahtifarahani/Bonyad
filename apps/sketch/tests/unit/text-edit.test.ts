import { describe, expect, test } from 'vitest'

import { findLiterals, normaliseText } from '../../server/agreement/source.ts'
import { applyEdit, planTextEdit } from '../../server/agreement/text-edit.ts'
import ts from '../../server/typescript.ts'

const ref = { file: 'example.tsx', line: 1, col: 1, tag: 'th' }

test('a unique header literal is patched in place, byte-identical elsewhere', () => {
  const source =
    "// Keep this formatting.\nexport const columns = [{ header: 'Status', size: 90 }];\n"
  const files: Record<string, string> = {
    'example.tsx': '<Table />',
    'files/columns.tsx': source,
  }
  const plan = planTextEdit(files, ref, 'Status')
  expect(plan.kind).toBe('patch')
  if (plan.kind !== 'patch') throw new Error('Expected a header patch')
  expect(plan.hit).toMatchObject({ file: 'files/columns.tsx', prop: 'header' })
  expect(applyEdit(source, plan.hit, 'State')).toBe(
    source.replace("'Status'", "'State'"),
  )
})

test('a sortable header title is patched like a header literal', () => {
  const source =
    'export const columns = col.columns([\n  col.accessor(\'createdAt\', {\n    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ ثبت" />,\n  }),\n])\n'
  const plan = planTextEdit(
    { 'example.tsx': '<table.DataTable />', 'files/columns.tsx': source },
    ref,
    'تاریخ ثبت',
  )
  expect(plan.kind).toBe('patch')
  if (plan.kind !== 'patch') throw new Error('Expected a title patch')
  expect(plan.hit).toMatchObject({ file: 'files/columns.tsx', prop: 'title' })
})

test('a duplicate literal is resolved by the selected range', () => {
  const source = `const page = <Box>
  <Button>
    Status
  </Button>
  <Button>Status</Button>
</Box>;`
  const plan = planTextEdit(
    { 'example.tsx': source },
    { ...ref, line: 2, col: 3, tag: 'button' },
    'Status',
  )
  expect(plan.kind).toBe('patch')
  if (plan.kind !== 'patch')
    throw new Error('Expected the selected button patch')
  expect(plan.hit).toMatchObject({ file: 'example.tsx', kind: 'jsx-text' })
  expect(applyEdit(source, plan.hit, 'State')).toBe(`const page = <Box>
  <Button>
    State
  </Button>
  <Button>Status</Button>
</Box>;`)
})

test('a duplicate literal is resolved by the header prop across files', () => {
  const files: Record<string, string> = {
    'example.tsx': '<Table />',
    'files/columns.tsx': "export const columns = [{ header: 'Status' }];",
    'files/form.ts': "export const field = { label: 'Status' };",
  }
  const plan = planTextEdit(files, ref, 'Status')
  expect(plan.kind).toBe('patch')
  if (plan.kind !== 'patch') throw new Error('Expected the header patch')
  expect(plan.hit).toMatchObject({ file: 'files/columns.tsx', prop: 'header' })
  expect({
    ...files,
    [plan.hit.file]: applyEdit(files[plan.hit.file], plan.hit, 'State'),
  }).toEqual({
    'example.tsx': '<Table />',
    'files/columns.tsx': "export const columns = [{ header: 'State' }];",
    'files/form.ts': "export const field = { label: 'Status' };",
  })
})

test.each(['label', 'title'])(
  'a non-header selection can resolve the %s prop',
  (prop) => {
    const files: Record<string, string> = {
      'example.tsx': '<Form />',
      'files/config.ts': `export const field = { ${prop}: 'Name' };`,
      'files/columns.tsx': "export const columns = [{ header: 'Name' }];",
    }
    const plan = planTextEdit(files, { ...ref, tag: 'input' }, 'Name')
    expect(plan.kind).toBe('patch')
    if (plan.kind !== 'patch') throw new Error('Expected the field patch')
    expect(plan.hit).toMatchObject({ file: 'files/config.ts', prop })
    expect({
      ...files,
      [plan.hit.file]: applyEdit(files[plan.hit.file], plan.hit, 'Title'),
    }).toEqual({
      'example.tsx': '<Form />',
      'files/config.ts': `export const field = { ${prop}: 'Title' };`,
      'files/columns.tsx': "export const columns = [{ header: 'Name' }];",
    })
  },
)

test('mock data and interpolated templates plan none', () => {
  expect(
    planTextEdit(
      {
        'example.tsx': '<Table />',
        'files/mock-api.ts': "export const rows = [{ title: 'Status' }];",
      },
      ref,
      'Status',
    ),
  ).toEqual({ kind: 'none' })
  expect(
    planTextEdit(
      { 'example.tsx': 'const page = <Box>{`Status ${value}`}</Box>;' },
      ref,
      'Status',
    ),
  ).toEqual({ kind: 'none' })
  expect(planTextEdit({ 'example.tsx': '<Box />' }, ref, 'Missing')).toEqual({
    kind: 'none',
  })
})

test('mock data is dropped before resolving an editable hit', () => {
  const files: Record<string, string> = {
    'example.tsx': '<Button>Status</Button>',
    'files/mock-api.ts': "export const rows = [{ title: 'Status' }];",
  }
  const plan = planTextEdit(files, { ...ref, tag: 'button' }, 'Status')
  expect(plan.kind).toBe('patch')
  if (plan.kind !== 'patch') throw new Error('Expected the non-mock patch')
  expect(plan.hit.file).toBe('example.tsx')
  expect({
    ...files,
    [plan.hit.file]: applyEdit(files[plan.hit.file], plan.hit, 'State'),
  }).toEqual({
    'example.tsx': '<Button>State</Button>',
    'files/mock-api.ts': "export const rows = [{ title: 'Status' }];",
  })
})

test('a unique hit outside the clicked element is ambiguous', () => {
  const files: Record<string, string> = {
    'example.tsx': "const unrelated = 'Status';\nconst page = <Box />;",
  }
  expect(
    planTextEdit(files, { ...ref, line: 2, col: 14, tag: 'div' }, 'Status'),
  ).toEqual({
    kind: 'ambiguous',
    hits: [
      expect.objectContaining({ file: 'example.tsx', line: 1, kind: 'string' }),
    ],
  })
})

test('a missing source location never makes an unrelated unique literal editable', () => {
  const files: Record<string, string> = {
    'files/other.ts': "export const word = 'Status';",
  }
  expect(planTextEdit(files, ref, 'Status')).toEqual({
    kind: 'ambiguous',
    hits: [
      expect.objectContaining({
        file: 'files/other.ts',
        line: 1,
        kind: 'string',
      }),
    ],
  })
})

test('multiple candidates stay ambiguous instead of picking the first one', () => {
  const files: Record<string, string> = {
    'example.tsx': '<Box>Status<Button>Status</Button></Box>',
    'files/columns.tsx':
      "export const columns = [{ header: 'Status' }, { header: 'Status' }];",
  }
  expect(planTextEdit(files, ref, 'Status')).toEqual({
    kind: 'ambiguous',
    hits: [
      expect.objectContaining({ file: 'example.tsx', kind: 'jsx-text' }),
      expect.objectContaining({ file: 'example.tsx', kind: 'jsx-text' }),
      expect.objectContaining({ file: 'files/columns.tsx', prop: 'header' }),
      expect.objectContaining({ file: 'files/columns.tsx', prop: 'header' }),
    ],
  })
})

const literals = [
  ['single-quoted string', "const value = 'old';"],
  ['double-quoted string', 'const value = "old";'],
  ['template string', 'const value = `old`;'],
  ['single-quoted JSX attribute', "const page = <Button title='old' />;"],
  ['double-quoted JSX attribute', 'const page = <Button title="old" />;'],
  ['inline JSX text', 'const page = <Button>old</Button>;'],
  ['wrapped JSX text', 'const page = <Button>\n    old\n  </Button>;'],
]
const edits = [
  'new',
  'متن تازه با نیم‌فاصله',
  'both \'single\' and "double" quotes',
  'a `backtick`',
  'a \\ backslash and literal \\n',
  'first\nsecond',
  'first\r\nsecond',
  '{braces}',
  '${notAnExpression}',
  '<tag> &name; &amp; &#65;',
  'quotes \' " ` \\ \n { } ${value} < > &name;',
  '  padded text  ',
  '\ttext\t',
  '',
  '   ',
  '\0\b\f',
]

describe.each(literals)('%s', (_name, source) => {
  test.each(edits)(
    'keeps %j parseable and preserves its exact text',
    (newText) => {
      const [hit] = findLiterals({ 'example.tsx': source }, 'old')
      expect(hit).toBeDefined()
      const edited = applyEdit(source, hit, newText)
      expect(edited.slice(0, hit.start)).toBe(source.slice(0, hit.start))
      expect(edited.endsWith(source.slice(hit.end))).toBe(true)
      const file = ts.createSourceFile(
        'example.tsx',
        edited,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      )
      expect(
        (file as ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] })
          .parseDiagnostics,
      ).toEqual([])
      const values: string[] = []
      function visit(node: ts.Node) {
        if (
          ts.isStringLiteral(node) ||
          ts.isNoSubstitutionTemplateLiteral(node)
        )
          values.push(node.text)
        else if (ts.isJsxText(node) && normaliseText(node.text))
          values.push(normaliseText(node.text))
        ts.forEachChild(node, visit)
      }
      visit(file)
      expect(values).toEqual([newText])
    },
  )
})

test('wrapped JSX text replaces one full range while preserving its surrounding whitespace', () => {
  const source = 'const page = <Button>\n    first\n    second\n  </Button>;'
  const [hit] = findLiterals({ 'example.tsx': source }, 'first second')
  expect(applyEdit(source, hit, 'new')).toBe(
    'const page = <Button>\n    new\n  </Button>;',
  )
  const edited = applyEdit(source, hit, 'literal &amp; <tag>')
  expect(edited).toBe(
    'const page = <Button>\n    {"literal &amp; <tag>"}\n  </Button>;',
  )
  const [updated] = findLiterals(
    { 'example.tsx': edited },
    'literal &amp; <tag>',
  )
  expect(updated).toMatchObject({ kind: 'string', data: false })
  expect(JSON.parse(edited.slice(updated.start, updated.end))).toBe(
    'literal &amp; <tag>',
  )
})
