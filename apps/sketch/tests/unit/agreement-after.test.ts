import type { AnyFn } from '../mock-types.ts'
import type * as PathsModule from '../../server/paths.ts'
import type { TurnEndContext } from '../../server/chats/agreement.ts'
import type {
  ChatEventBody,
  SelectionRef,
  TrayItem,
} from '../../shared/protocol.ts'

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { script } from '../../scripts/fake-agreement.ts'
import { afterTurn, agreementSummary } from '../../server/chats/agreement.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { snapshotDir } from '../../server/paths.ts'

const fixture = vi.hoisted(() => ({ dir: '' }))
vi.mock('../../server/paths.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof PathsModule>()),
  snapshotDir: (id: string, turn: number) =>
    join(fixture.dir, 'snapshots', id, String(turn)),
}))

const page =
  'const Page = () => (\n  <section>\n    <button>Save</button>\n  </section>\n);'
const ref = (patch: Partial<SelectionRef> = {}): SelectionRef => ({
  id: 's',
  file: 'files/Page.tsx',
  line: 3,
  col: 5,
  component: 'Button',
  tag: 'button',
  label: 'Save button',
  snapshotTurn: 1,
  ...patch,
})
const item = (
  n = 1,
  selection = [ref()],
  note = 'Make it larger',
): TrayItem => ({
  n,
  selection,
  note,
})
let c: TurnEndContext
function append(body: ChatEventBody) {
  return c.store.append(c.id, body)
}
function user(items: TrayItem[] = [item()]) {
  append({ type: 'user', turn: c.turn, text: '', steered: false, items })
}
function snapshot(turn: number, files: Record<string, string>) {
  mkdirSync(snapshotDir(c.id, turn), { recursive: true })
  for (const [file, source] of Object.entries(files)) {
    const path = join(snapshotDir(c.id, turn), file)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, source)
  }
}
function text(delta: string, turn = c.turn) {
  append({ type: 'text', turn, delta })
}
beforeEach(() => {
  fixture.dir = mkdtempSync(join(tmpdir(), 'agreement-after-'))
  const store = new ChatStore(join(fixture.dir, 'chats'))
  store.create({ id: 'c', model: 'fake', createdAt: 0 })
  c = { id: 'c', turn: 2, ok: true, store }
  snapshot(1, { 'files/Page.tsx': page })
  snapshot(2, { 'files/Page.tsx': page })
})
afterEach(() => {
  vi.restoreAllMocks()
  rmSync(fixture.dir, { recursive: true, force: true })
})

test('an out-of-scope file yields a report-only warning followed by outcomes', async () => {
  user()
  snapshot(2, {
    'files/OutOfScope.tsx': 'export const Outside = () => <div />;',
  })
  text('1. انجام شد')
  expect(await afterTurn(c)).toEqual([
    {
      type: 'scope_warning',
      turn: 2,
      outside: [{ file: 'files/OutOfScope.tsx', lines: [] }],
      reverted: [],
    },
    { type: 'items_outcome', turn: 2, items: [{ n: 1, done: true }] },
  ])
  expect(c.store.events(c.id).some((e) => e.type === 'scope_warning')).toBe(
    false,
  )
})

test('selected JSX subtrees are allowed but their siblings are not', async () => {
  const before =
    'const Page = () => (\n  <section>\n    <button>\n      Save\n    </button>\n    <aside>Other</aside>\n  </section>\n);'
  snapshot(1, { 'files/Page.tsx': before })
  snapshot(2, {
    'files/Page.tsx': before.replace('Save', 'Send').replace('Other', 'Else'),
  })
  user()
  expect((await afterTurn(c))[0]).toEqual({
    type: 'scope_warning',
    turn: 2,
    outside: [{ file: 'files/Page.tsx', lines: [[6, 6]] }],
    reverted: [],
  })
})

test('columns files found by text or hint, mock data and imports count as in scope', async () => {
  const columns =
    "export const columns = [\n { header: 'Created' },\n { header: 'Status' }\n];"
  snapshot(1, { 'files/columns.ts': columns })
  snapshot(2, {
    'files/Page.tsx': "import { Button } from './Button';\n" + page,
    'files/columns.ts': columns.replace('Status', 'State'),
    'files/mock-api.ts': "export const rows = [{ value: 'Changed' }];",
  })
  user([item(1, [ref({ text: 'Created', hint: 'Status' })])])
  expect(await afterTurn(c)).toEqual([
    { type: 'items_outcome', turn: 2, items: [{ n: 1, done: false }] },
  ])
})

test('literal hits are allowed even for a library-only ref with no file', async () => {
  snapshot(1, { 'files/columns.ts': "export const title = 'Created';" })
  snapshot(2, { 'files/columns.ts': "export const title = 'Changed';" })
  user([item(1, [ref({ file: undefined, hint: 'Created' })])])
  expect((await afterTurn(c)).map((e) => e.type)).toEqual(['items_outcome'])
})

test('outcome lines accept Latin and Persian digits; absent and unknown items are not done', async () => {
  user([item(1), item(12), item(3), item(4)])
  text('- Summary\n1. انجام شد\n  ۱۲. انجام نشد: waiting\n')
  text('۳. انجام شد\n99. انجام شد\nitem 4. انجام شد')
  expect((await afterTurn(c)).at(-1)).toEqual({
    type: 'items_outcome',
    turn: 2,
    items: [
      { n: 1, done: true },
      { n: 12, done: false },
      { n: 3, done: true },
      { n: 4, done: false },
    ],
  })
})

test('only the final text block of this turn supplies outcomes, not narration or a prior turn', async () => {
  user([item(1), item(2), item(3)])
  text('3. انجام شد', 1)
  text('1. انجام شد')
  append({
    type: 'tool_start',
    turn: 2,
    callId: 't',
    name: 'Read',
    label: 'Read',
  })
  append({
    type: 'tool_end',
    turn: 2,
    callId: 't',
    name: 'Read',
    content: '',
    isError: false,
    durationMs: 1,
  })
  text('2. انجام شد')
  expect((await afterTurn(c)).at(-1)).toMatchObject({
    items: [
      { n: 1, done: false },
      { n: 2, done: true },
      { n: 3, done: false },
    ],
  })
})

test('a turn without text never borrows outcomes from a prior turn', async () => {
  text('1. انجام شد', 1)
  user()
  expect((await afterTurn(c)).at(-1)).toMatchObject({
    items: [{ n: 1, done: false }],
  })
})

test.each([
  {
    targeted: false,
    expected: expect.objectContaining({
      type: 'scope_warning',
      reverted: ['Hand edited'],
    }),
  },
  { targeted: true, expected: 'items_outcome' },
])(
  'a vanished hand edit is reported, except when targeted ($targeted)',
  async ({ targeted, expected }) => {
    append({
      type: 'manual_edit',
      turn: 1,
      file: 'files/title.ts',
      oldText: 'Old',
      newText: 'Hand edited',
    })
    snapshot(1, { 'files/title.ts': "export const title = 'Hand edited';" })
    snapshot(2, { 'files/title.ts': "export const title = 'Old';" })
    user([item(1, [ref(targeted ? { hint: 'Hand edited' } : {})])])
    const events = await afterTurn(c)
    // A targeted item keeps the hand edit (its only event is the outcome); an untargeted one
    // first warns that the edit was reverted.
    expect(targeted ? events.map((e) => e.type) : events[0]).toEqual(
      targeted ? [expected] : expected,
    )
  },
)

test('a ref targeting the containing JSX may change a hand-edited literal', async () => {
  append({
    type: 'manual_edit',
    turn: 1,
    file: 'files/Page.tsx',
    oldText: 'Old',
    newText: 'Save',
  })
  snapshot(2, { 'files/Page.tsx': page.replace('Save', 'Send') })
  user()
  expect((await afterTurn(c)).map((e) => e.type)).toEqual(['items_outcome'])
})

test('reverted edits must be literals in the base file and vanish from that file', async () => {
  append({
    type: 'manual_edit',
    turn: 1,
    file: 'files/title.ts',
    oldText: 'Old',
    newText: 'Kept',
  })
  append({
    type: 'manual_edit',
    turn: 1,
    file: 'files/title.ts',
    oldText: 'Old',
    newText: 'Absent',
  })
  snapshot(1, { 'files/title.ts': "export const title = 'Kept'; // Absent" })
  snapshot(2, { 'files/title.ts': "export const title = 'Kept';" })
  user()
  const warning = (await afterTurn(c)).find((e) => e.type === 'scope_warning')
  expect(warning).toMatchObject({ reverted: [] })
})

test('the selected snapshot is the base, even after other turns have run', async () => {
  c.turn = 4
  snapshot(3, {
    'files/Page.tsx': page,
    'files/Later.tsx': 'export const later = 1;',
  })
  snapshot(4, { 'files/Page.tsx': page })
  user()
  expect((await afterTurn(c)).map((e) => e.type)).toEqual(['items_outcome'])
})

test('mixed selection snapshots fall back to the snapshot immediately before the turn', async () => {
  c.turn = 4
  snapshot(3, {
    'files/Page.tsx': page,
    'files/Later.tsx': 'export const later = 1;',
  })
  snapshot(4, { 'files/Page.tsx': page })
  user([item(1, [ref(), ref({ id: 's2', snapshotTurn: 2 })])])
  expect((await afterTurn(c))[0]).toMatchObject({
    type: 'scope_warning',
    outside: [{ file: 'files/Later.tsx', lines: [] }],
  })
})

test.each(['base zero', 'failed'])(
  '%s skips scope but still emits outcomes',
  async (mode) => {
    user([item(1, [ref({ snapshotTurn: mode === 'base zero' ? 0 : 1 })])])
    c.ok = mode !== 'failed'
    snapshot(2, { 'files/Outside.tsx': 'export const outside = 1;' })
    text('1. انجام شد')
    expect(await afterTurn(c)).toEqual([
      { type: 'items_outcome', turn: 2, items: [{ n: 1, done: true }] },
    ])
  },
)

test('missing snapshots cannot prevent the check half from reporting outcomes', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  rmSync(snapshotDir(c.id, 1), { recursive: true })
  user()
  text('1. انجام شد')
  expect(await afterTurn(c)).toEqual([
    { type: 'items_outcome', turn: 2, items: [{ n: 1, done: true }] },
  ])
  expect(warn).toHaveBeenCalled()
})

test('turns without items, including steered items, emit nothing', async () => {
  append({ type: 'user', turn: 2, text: 'General', steered: false })
  append({
    type: 'user',
    turn: 2,
    text: 'Steer',
    steered: true,
    items: [item()],
  })
  expect(await afterTurn(c)).toEqual([])
  expect(agreementSummary(c.store.events(c.id))).toBe('')
})

test('agreementSummary lists every pointed item, its turn and its own outcome', () => {
  user([
    item(1),
    item(
      2,
      [ref({ label: 'Title' }), ref({ label: 'Subtitle' })],
      'Change both',
    ),
  ])
  append({
    type: 'items_outcome',
    turn: 2,
    items: [
      { n: 1, done: true },
      { n: 2, done: false },
    ],
  })
  c.turn = 3
  user([item(1, [ref({ label: 'Next' })], 'Try again')])
  append({ type: 'items_outcome', turn: 3, items: [{ n: 1, done: false }] })
  expect(agreementSummary(c.store.events(c.id))).toBe(
    '## Pointed items\n\n' +
      'turn 2, item 1 («Save button»): Make it larger — done\n' +
      'turn 2, item 2 («Title، Subtitle»): Change both — not done\n' +
      'turn 3, item 1 («Next»): Try again — not done',
  )
})

test('agreementSummary treats a missing outcome as not done and keeps each item on one line', () => {
  user([item(1, [ref({ label: 'Save\nbutton' })], 'Make\nit larger')])
  expect(agreementSummary(c.store.events(c.id))).toBe(
    '## Pointed items\n\nturn 2, item 1 («Save button»): Make it larger — not done',
  )
})

test('agreementSummary marks an item without a note', () => {
  user([item(1, [ref({ label: 'Save' })], '  ')])
  expect(agreementSummary(c.store.events(c.id))).toBe(
    '## Pointed items\n\nturn 2, item 1 («Save»): (no note) — not done',
  )
})

test('the fake out-of-scope branch writes once and SEL_DONE returns numbered completion', async () => {
  const write = vi.fn<AnyFn>()
  const reply = vi.fn<AnyFn>()
  const ctx = {
    folder: '',
    text: 'SEL_OUT_OF_SCOPE',
    step: 0,
    messages: [],
    call: vi.fn<AnyFn>(),
    write,
    reply,
  }
  expect(await script(ctx)).toBe(true)
  expect(write).toHaveBeenCalledWith('files/OutOfScope.tsx', expect.any(String))
  write.mockClear()
  expect(await script({ ...ctx, step: 1 })).toBe(true)
  expect(write).not.toHaveBeenCalled()
  expect(await script({ ...ctx, text: 'SEL_DONE' })).toBe(true)
  const done = reply.mock.calls.at(-1)![0]
  expect(
    done.split('\n').filter((line: string) => line.startsWith('- ')),
  ).toHaveLength(3)
  expect(done).toMatch(/^1\. انجام شد$/m)
  expect(await script({ ...ctx, text: 'SEL_ECHO' })).toBe(true)
  expect(reply).toHaveBeenLastCalledWith('باشه.')
  expect(await script({ ...ctx, text: 'other' })).toBe(false)
})

test('unscoped events do not split streamed outcome text after filtering to the current turn', async () => {
  user()
  text('1. انجام ')
  append({ type: 'approved' })
  text('شد')
  text('1. انجام نشد', 3)
  expect((await afterTurn(c)).at(-1)).toMatchObject({
    items: [{ n: 1, done: true }],
  })
})
