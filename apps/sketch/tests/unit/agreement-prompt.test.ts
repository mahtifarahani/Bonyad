import type { AnyFn } from '../mock-types.ts'
import type * as NodeFsModule from 'node:fs'
import type * as PathsModule from '../../server/paths.ts'
import type { PromptContext } from '../../server/chats/prompt.ts'
import type { SelectionRef, TrayItem } from '../../shared/protocol.ts'

import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { script } from '../../scripts/fake-agreement.ts'
import { agreementPrompt } from '../../server/chats/agreement.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { demoDir, snapshotDir } from '../../server/paths.ts'

const fixture = vi.hoisted(() => ({ dir: '' }))
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof NodeFsModule>()
  return { ...fs, readFileSync: vi.fn<typeof fs.readFileSync>(fs.readFileSync) }
})
vi.mock('../../server/paths.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof PathsModule>()),
  demoDir: (id: string) => join(fixture.dir, 'demos', id),
  snapshotDir: (id: string, turn: number) =>
    join(fixture.dir, 'snapshots', id, String(turn)),
}))

const intro =
  '[selection] The person pointed at these parts of the preview. Change only these elements and their subtree unless a note asks otherwise. The general instruction below applies to every item without a note.\nAfter your three summary bullets, add one line per item: «<n>. انجام شد» or «<n>. انجام نشد: <reason>».'
const outcome =
  '\n\n[selection outcome] Required, as the one exception to "no footer after the bullets": after the three bullets, write one line per item, numbered as above, e.g. «1. انجام شد» or «1. انجام نشد: <reason>».'
const handIntro =
  '[hand edits] The person edited these texts by hand. Keep them; do not revert them.'
let c: PromptContext
const ref = (patch: Partial<SelectionRef> = {}): SelectionRef => ({
  id: 's',
  file: 'files/List.tsx',
  line: 2,
  col: 3,
  component: 'Table',
  tag: 'table',
  label: 'ستون "تاریخ ثبت"',
  text: 'تاریخ ثبت',
  snapshotTurn: 1,
  ...patch,
})
const item = (selection = [ref()], note = ''): TrayItem => ({
  n: 1,
  selection,
  note,
})
function write(root: string, file: string, source: string) {
  const path = join(root, file)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, source)
}
function manual(oldText: string, newText: string, file = 'files/title.ts') {
  c.store.append(c.id, { type: 'manual_edit', turn: 2, file, oldText, newText })
}
beforeEach(() => {
  fixture.dir = mkdtempSync(join(tmpdir(), 'agreement-prompt-'))
  const store = new ChatStore(join(fixture.dir, 'chats'))
  store.create({ id: 'c', model: 'fake', createdAt: 0 })
  c = {
    id: 'c',
    turn: 2,
    body: { text: 'general', items: [item()] },
    note: null,
    auto: false,
    store,
  }
  write(
    snapshotDir('c', 1),
    'files/List.tsx',
    'const Page = () => (\n  <Table columns={columns} />\n);',
  )
  write(
    snapshotDir('c', 1),
    'files/columns.tsx',
    "export const columns = [\n  { header: 'تاریخ ثبت' }\n];",
  )
  vi.mocked(readFileSync).mockClear()
})
afterEach(() => rmSync(fixture.dir, { recursive: true, force: true }))

test('the block reads the selection snapshot, not the live demo, and prints its opening tag', () => {
  write(demoDir('c'), 'files/List.tsx', '<LiveOnly />')
  c.body.items = [
    item([ref({ component: 'WrongClientName' })], 'make it wider'),
  ]
  const block = agreementPrompt(c)
  expect(block).toBe(
    `${intro}\n\n1. «ستون "تاریخ ثبت"» — files/List.tsx:2:3 <Table>\n   note: make it wider\n   1: const Page = () => (\n   2:   <Table columns={columns} />\n   3: );\n   text "تاریخ ثبت" is defined at files/columns.tsx:2:\n   1: export const columns = [\n   2:   { header: 'تاریخ ثبت' }\n   3: ];${outcome}`,
  )
  expect(block).not.toContain('LiveOnly')
})

test('a screenshot reference and a visual-node path never reach the prompt', () => {
  const plain = agreementPrompt(c)
  c.body.items = [
    {
      ...item([ref({ path: [0, 2, 1] })]),
      shot: {
        snap: '11111111-1111-1111-1111-111111111111',
        attachment: 'abc',
        w: 10,
        h: 10,
      },
    },
  ]
  expect(agreementPrompt(c)).toBe(plain)
})

test('a body cell carries its column via hint, excludes data, and explains the row key', () => {
  write(
    snapshotDir('c', 1),
    'files/mock-api.ts',
    "export const rows = [{ value: 'مشتری' }];",
  )
  c.body.items = [
    item([ref({ text: 'مشتری', hint: 'تاریخ ثبت', key: 'row-7' })]),
  ]
  const block = agreementPrompt(c)
  expect(block).toContain('text "تاریخ ثبت" is defined at files/columns.tsx:2:')
  expect(block).not.toContain('text "مشتری" is defined')
  expect(block).toContain('(row key row-7; the change applies to every row)')
})

test('an item without a note points at the general instruction; every selection has a location', () => {
  c.body.items = [item([ref(), ref({ id: 's2' })], '  ')]
  const block = agreementPrompt(c)
  expect(block).toContain(intro)
  expect(block).toContain('note: (no note: follow the general instruction)')
  expect(block.match(/— files\/List.tsx:2:3 <Table>/g)).toHaveLength(2)
})

test('literal-only refs print literal hits, without a fabricated JSX location', () => {
  c.body.items = [
    item([ref({ file: '', line: 0, col: 0, component: '', tag: '' })]),
  ]
  const block = agreementPrompt(c)
  expect(block).toContain('1. «ستون "تاریخ ثبت"»')
  expect(block).toContain('text "تاریخ ثبت" is defined at files/columns.tsx:2:')
  expect(block).not.toContain('— :0:0')
  expect(block).not.toContain('location unavailable')
})

test.each([
  '../outside.tsx',
  '/absolute.tsx',
  'C:\\absolute.tsx',
  'files/../List.tsx',
  'files/nu\0l.tsx',
])('an unsafe file %j yields an unavailable line and reads nothing', (file) => {
  c.body.items = [item([ref({ file })])]
  expect(agreementPrompt(c)).toMatch(/\(location unavailable: [^)]+\)/)
  expect(readFileSync).not.toHaveBeenCalled()
})

test.each([999, NaN, -1, 1.5])(
  'a missing or invalid snapshot %s yields an unavailable line and reads nothing',
  (snapshotTurn) => {
    c.body.items = [item([ref({ snapshotTurn })])]
    expect(agreementPrompt(c)).toMatch(/\(location unavailable: [^)]+\)/)
    expect(readFileSync).not.toHaveBeenCalled()
  },
)

test('a missing snapshot for a literal-only selection reads nothing', () => {
  c.body.items = [item([ref({ file: '', line: 0, col: 0, snapshotTurn: 999 })])]
  expect(agreementPrompt(c)).toContain('(location unavailable:')
  expect(readFileSync).not.toHaveBeenCalled()
})

test('a symlink escaping the snapshot reads nothing', () => {
  write(fixture.dir, 'outside.tsx', '<Secret />')
  symlinkSync(
    join(fixture.dir, 'outside.tsx'),
    join(snapshotDir('c', 1), 'link.tsx'),
  )
  c.body.items = [item([ref({ file: 'link.tsx' })])]
  expect(agreementPrompt(c)).toContain('(location unavailable:')
  expect(readFileSync).not.toHaveBeenCalled()
})

test('an unreadable selected file does not search the rest of the snapshot', () => {
  c.body.items = [item([ref({ file: 'missing.tsx' })])]
  const block = agreementPrompt(c)
  expect(block).toContain('(location unavailable:')
  expect(block).not.toContain('is defined at')
  expect(
    vi
      .mocked(readFileSync)
      .mock.calls.every(([path]) => String(path).endsWith('/missing.tsx')),
  ).toBe(true)
})

test('literal lookup accepts 1–80 characters and only one to three non-data hits', () => {
  const snapshot = snapshotDir('c', 1)
  write(
    snapshot,
    'files/limits.ts',
    `export const labels = ${JSON.stringify(['x', 'a'.repeat(80), 'b'.repeat(81), 'repeat', 'repeat', 'repeat', 'repeat', 'three', 'three', 'three'])};`,
  )
  write(snapshot, 'files/mock-api.ts', `export const labels = ['x', 'x', 'x'];`)
  c.body.items = [
    item(
      ['x', 'a'.repeat(80), 'b'.repeat(81), 'repeat', 'three'].map((text) =>
        ref({ file: '', line: 0, col: 0, text }),
      ),
    ),
  ]
  const block = agreementPrompt(c)
  expect(block).toContain('text "x" is defined at files/limits.ts:1:')
  expect(block).toContain(`text "${'a'.repeat(80)}" is defined at`)
  expect(block).not.toContain(`text "${'b'.repeat(81)}" is defined at`)
  expect(block).not.toContain('text "repeat" is defined at')
  expect(block.match(/text "three" is defined at/g)).toHaveLength(3)
})

test('the block keeps its head and says exactly how much was cut within 8,000 characters', () => {
  c.body.items = [item([ref({ text: undefined })], 'z'.repeat(20_000))]
  const block = agreementPrompt(c)
  expect(block.startsWith(intro)).toBe(true)
  expect(block.length).toBeLessThanOrEqual(8000)
  const marker = /\n\[cut: (\d+) more characters\]$/.exec(block)!
  expect(marker).not.toBeNull()
  const tail =
    '\n   1: const Page = () => (\n   2:   <Table columns={columns} />\n   3: );'
  const full = `${intro}\n\n1. «ستون "تاریخ ثبت"» — files/List.tsx:2:3 <Table>\n   note: ${'z'.repeat(20_000)}${tail}${outcome}`
  expect(full.startsWith(block.slice(0, marker.index))).toBe(true)
  expect(Number(marker[1])).toBe(full.length - marker.index)
})

test.each([false, true])(
  'hand edits appear on every turn while still present, newest ten (auto=%s)',
  (auto) => {
    c.auto = auto
    c.body.items = undefined
    write(
      demoDir('c'),
      'files/title.ts',
      `export const titles = ${JSON.stringify(Array.from({ length: 12 }, (_, i) => `new-${i}`))};`,
    )
    for (let i = 0; i < 12; i++) manual(`old-${i}`, `new-${i}`)
    manual('removed', 'not present')
    const block = agreementPrompt(c)
    expect(block.startsWith(handIntro)).toBe(true)
    expect(block.match(/^- /gm)).toHaveLength(10)
    expect(block).toContain('- "old-11" → "new-11" in files/title.ts')
    expect(block).toContain('- "old-2" → "new-2" in files/title.ts')
    expect(block).not.toContain('"old-1"')
    expect(block).not.toContain('not present')
    expect(block.indexOf('"old-11"')).toBeLessThan(block.indexOf('"old-10"'))
  },
)

test('hand edits use literal matching, not substrings, and stay tied to their file', () => {
  c.body.items = undefined
  write(
    demoDir('c'),
    'files/title.tsx',
    `const label = <div>A &amp; B</div>; // gone\nconst longer = 'prefix substring suffix';`,
  )
  write(demoDir('c'), 'other.ts', "const label = 'moved';")
  manual('old', 'A & B', 'files/title.tsx')
  manual('old', 'gone', 'files/title.tsx')
  manual('old', 'substring', 'files/title.tsx')
  manual('old', 'moved', 'files/title.tsx')
  expect(agreementPrompt(c)).toBe(
    `${handIntro}\n- "old" → "A & B" in files/title.tsx`,
  )
})

test('hand-edit lines escape quotes and newlines without adding extra lines', () => {
  c.body.items = undefined
  const newText = 'a "quote"\nand a backslash \\'
  write(
    demoDir('c'),
    'files/title.ts',
    `const label = ${JSON.stringify(newText)};`,
  )
  manual('old\n"text"', newText)
  expect(agreementPrompt(c)).toBe(
    `${handIntro}\n- ${JSON.stringify('old\n"text"')} → ${JSON.stringify(newText)} in files/title.ts`,
  )
})

test('auto turns get only hand-edit lines even if items remain in the context', () => {
  c.auto = true
  write(demoDir('c'), 'files/title.ts', "const label = 'new';")
  manual('old', 'new')
  expect(agreementPrompt(c)).toBe(
    `${handIntro}\n- "old" → "new" in files/title.ts`,
  )
})

test('a turn with selections also carries hand edits and rechecks them on the next turn', () => {
  write(demoDir('c'), 'files/title.ts', "const label = 'new';")
  manual('old', 'new')
  expect(agreementPrompt(c)).toContain(
    `${handIntro}\n- "old" → "new" in files/title.ts`,
  )
  write(demoDir('c'), 'files/title.ts', "const label = 'changed again';")
  expect(agreementPrompt(c)).not.toContain('[hand edits]')
})

test('selections in the same item retain their own snapshot turn', () => {
  write(
    snapshotDir('c', 3),
    'files/List.tsx',
    'const Page = () => (\n  <OtherTable />\n);',
  )
  c.body.items = [item([ref(), ref({ snapshotTurn: 3 })])]
  const block = agreementPrompt(c)
  expect(block).toContain('files/List.tsx:2:3 <Table>')
  expect(block).toContain('files/List.tsx:2:3 <OtherTable>')
})

test('no items and no surviving hand edits yield an empty block without reading the demo unnecessarily', () => {
  c.body.items = undefined
  expect(agreementPrompt(c)).toBe('')
  expect(readFileSync).not.toHaveBeenCalled()
  manual('old', 'gone')
  expect(agreementPrompt(c)).toBe('')
})

test('SEL_ECHO replies plainly without a tool call; unrelated keywords fall through', async () => {
  const ctx = {
    folder: '',
    text: 'SEL_ECHO',
    step: 0,
    messages: [],
    call: vi.fn<AnyFn>(),
    write: vi.fn<AnyFn>(),
    reply: vi.fn<AnyFn>(),
  }
  expect(await script(ctx)).toBe(true)
  expect(ctx.reply).toHaveBeenCalledWith(expect.any(String))
  expect(ctx.call).not.toHaveBeenCalled()
  expect(ctx.write).not.toHaveBeenCalled()
  expect(await script({ ...ctx, text: 'BUILD' })).toBe(false)
})

test('an item with several selections prints one location line each and its note once', () => {
  c.body.items = [
    item(
      [ref(), ref({ id: 't', label: 'دکمه "ثبت"', text: undefined })],
      'wider',
    ),
  ]
  const block = agreementPrompt(c)
  expect(block).toContain(
    '1. «ستون "تاریخ ثبت"» — files/List.tsx:2:3 <Table>\n1. «دکمه "ثبت"» — files/List.tsx:2:3 <Table>\n   note: wider\n',
  )
  expect(block.match(/note:/g)).toHaveLength(1)
})
