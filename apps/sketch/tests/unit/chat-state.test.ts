import type * as ChatStateModule from '../../src/chat/chat-state.ts'
import type { ChatEvent, ChatEventBody } from '../../shared/protocol.ts'

import { expect, test } from 'vitest'

import {
  applyChatEvent,
  groupThreadEntries,
  initialChatState,
} from '../../src/chat/chat-state.ts'

const event = (e: ChatEventBody, seq = 1): ChatEvent => ({ ...e, seq, at: 0 })
test('text deltas of one turn join into one entry', () => {
  let x = applyChatEvent(
    initialChatState(),
    event({ type: 'text', turn: 1, delta: 'سلام' }),
  )
  x = applyChatEvent(x, event({ type: 'text', turn: 1, delta: 'دنیا' }, 2))
  expect(x.entries).toHaveLength(1)
  expect(x.entries[0]).toMatchObject({ type: 'text', text: 'سلامدنیا' })
})
test('a user event projects its items and attachments', () => {
  const items = [
    {
      n: 1,
      note: 'بزرگ‌تر',
      selection: [
        {
          id: 's',
          file: 'a.tsx',
          line: 1,
          col: 1,
          component: 'X',
          tag: 'div',
          label: 'جدول',
          snapshotTurn: 1,
        },
      ],
    },
  ]
  const {
    entries: [entry],
  } = applyChatEvent(
    initialChatState(),
    event({
      type: 'user',
      turn: 1,
      text: '',
      steered: false,
      items,
      attachments: [{ id: 'f1', name: 'spec.yaml' }],
    }),
  )
  expect(entry).toMatchObject({
    items,
    attachments: [{ id: 'f1', name: 'spec.yaml' }],
  })
})
test('tool_end closes its tool_start by callId', () => {
  let x = applyChatEvent(
    initialChatState(),
    event({
      type: 'tool_start',
      turn: 1,
      callId: 'a',
      name: 'Read',
      label: 'read',
    }),
  )
  x = applyChatEvent(
    x,
    event(
      {
        type: 'tool_end',
        turn: 1,
        callId: 'a',
        name: 'Read',
        isError: true,
        content: 'bad',
        durationMs: 5,
      },
      2,
    ),
  )
  expect(x.entries[0]).toMatchObject({
    running: false,
    isError: true,
    durationMs: 5,
  })
})
test('a tool between texts splits narration from the answer', () => {
  let x = applyChatEvent(
    initialChatState(),
    event({ type: 'text', turn: 1, delta: 'a' }),
  )
  x = applyChatEvent(
    x,
    event(
      { type: 'tool_start', turn: 1, callId: 'a', name: 'Read', label: 'read' },
      2,
    ),
  )
  x = applyChatEvent(x, event({ type: 'text', turn: 1, delta: 'b' }, 3))
  expect(x.entries).toHaveLength(3)
})
test('turn_end adds a divider carrying previewOk', () => {
  expect(
    applyChatEvent(
      initialChatState(),
      event({
        type: 'turn_end',
        turn: 1,
        stopReason: 'done',
        previewOk: false,
      }),
    ).entries[0],
  ).toMatchObject({ type: 'divider', previewOk: false })
})
test('an error stop reason adds an error entry', () => {
  expect(
    applyChatEvent(
      initialChatState(),
      event({
        type: 'turn_end',
        turn: 1,
        stopReason: 'error',
        error: 'boom',
        previewOk: null,
      }),
    ).entries[0],
  ).toMatchObject({ type: 'error', text: 'boom' })
})
test('question_resolved marks the question answered', () => {
  let x = applyChatEvent(
    initialChatState(),
    event({ type: 'question', turn: 1, qid: 'q', questions: [] }),
  )
  x = applyChatEvent(
    x,
    event({ type: 'question_resolved', qid: 'q', answers: { a: 'b' } }, 2),
  )
  expect(x.entries[0]).toHaveProperty('answers', { a: 'b' })
})
test('groupThreadEntries folds tools and reasoning into one activity row per turn', () => {
  let x = applyChatEvent(
    initialChatState(),
    event({ type: 'reasoning', turn: 1, delta: 'a' }),
  )
  x = applyChatEvent(
    x,
    event(
      { type: 'tool_start', turn: 1, callId: 'a', name: 'Read', label: 'read' },
      2,
    ),
  )
  expect(groupThreadEntries(x.entries, 1)).toMatchObject([
    { kind: 'activity', entries: [{ type: 'reasoning' }, { type: 'tool' }] },
  ])
})
test('restored and approved become status entries', () => {
  let x = applyChatEvent(
    initialChatState(),
    event({ type: 'restored', turn: 2 }),
  )
  x = applyChatEvent(x, event({ type: 'approved' }, 2))
  expect(x.entries).toMatchObject([
    { type: 'status', text: 'به نسخهٔ نوبت ۲ برگشت.' },
    { type: 'status', text: 'تأیید شد.' },
  ])
})
test('steered messages split activity into stable parts and finish the earlier part', () => {
  const entries = [
    event({ type: 'reasoning', turn: 1, delta: 'before' }, 1),
    event({ type: 'user', turn: 1, text: 'steer', steered: true }, 2),
    event({ type: 'reasoning', turn: 1, delta: 'after' }, 3),
  ].reduce(applyChatEvent, initialChatState())
  expect(groupThreadEntries(entries.entries, 1)).toMatchObject([
    {
      kind: 'activity',
      key: 'activity-turn-1',
      state: 'succeeded',
      writing: false,
      entries: [{ text: 'before' }],
    },
    { kind: 'entry', entry: { type: 'user' } },
    {
      kind: 'activity',
      key: 'activity-turn-1-1',
      state: 'running',
      entries: [{ text: 'after' }],
    },
  ])
})
test('work after an answered question stays below the question', () => {
  const state = [
    event({ type: 'reasoning', turn: 1, delta: 'before' }, 1),
    event(
      {
        type: 'question',
        turn: 1,
        qid: 'q',
        questions: [
          {
            question: 'Which filters?',
            options: [{ label: 'All' }, { label: 'Search only' }],
          },
        ],
      },
      2,
    ),
    event({ type: 'question_resolved', qid: 'q', answers: {} }, 3),
    event(
      { type: 'tool_start', turn: 1, callId: 't', name: 'Write', label: 'w' },
      4,
    ),
    event({ type: 'text', turn: 1, delta: 'after' }, 5),
  ].reduce(applyChatEvent, initialChatState())
  expect(groupThreadEntries(state.entries, 1)).toMatchObject([
    { kind: 'activity', key: 'activity-turn-1', state: 'succeeded' },
    { kind: 'entry', entry: { type: 'question' } },
    {
      kind: 'activity',
      key: 'activity-turn-1-1',
      state: 'running',
      entries: [{ type: 'tool' }],
    },
    { kind: 'entry', entry: { type: 'text', text: 'after' } },
  ])
})
test('streaming answer stays outside activity after a steer and becomes narration when a tool follows', () => {
  let entries = [
    event({ type: 'reasoning', turn: 1, delta: 'before' }, 1),
    event({ type: 'user', turn: 1, text: 'steer', steered: true }, 2),
    event({ type: 'text', turn: 1, delta: 'answer' }, 3),
  ].reduce(applyChatEvent, initialChatState())
  expect(groupThreadEntries(entries.entries, 1).at(-1)).toMatchObject({
    kind: 'entry',
    entry: { text: 'answer' },
  })
  entries = applyChatEvent(
    entries,
    event(
      { type: 'tool_start', turn: 1, callId: 't', name: 'Read', label: 'read' },
      4,
    ),
  )
  expect(groupThreadEntries(entries.entries, 1).at(-1)).toMatchObject({
    kind: 'activity',
    key: 'activity-turn-1-1',
    state: 'running',
    writing: false,
    entries: [{ text: 'answer' }, { type: 'tool' }],
  })
  entries = applyChatEvent(
    entries,
    event({ type: 'text', turn: 1, delta: 'final' }, 5),
  )
  expect(groupThreadEntries(entries.entries, 1).at(-2)).toMatchObject({
    kind: 'activity',
    writing: true,
  })
  entries = applyChatEvent(
    entries,
    event(
      { type: 'turn_end', turn: 1, stopReason: 'done', previewOk: true },
      6,
    ),
  )
  expect(
    groupThreadEntries(entries.entries, null)
      .filter((row) => row.kind === 'activity')
      .every((row) => row.state === 'succeeded'),
  ).toBe(true)
})

test('reconnect overlap ignores coalesced deltas and every duplicate entry', () => {
  const log = [
    event({ type: 'user', turn: 1, text: 'hello', steered: false }, 1),
    event({ type: 'text', turn: 1, delta: 'a' }, 2),
    event({ type: 'text', turn: 1, delta: 'b' }, 3),
    event(
      { type: 'tool_start', turn: 1, callId: 'a', name: 'Read', label: 'read' },
      4,
    ),
    event({ type: 'question', turn: 1, qid: 'q', questions: [] }, 5),
    event(
      { type: 'turn_end', turn: 1, stopReason: 'done', previewOk: true },
      6,
    ),
    event({ type: 'approved' }, 7),
  ]
  const entries = log.reduce(applyChatEvent, initialChatState())
  expect(log.reduce(applyChatEvent, entries)).toBe(entries)
  expect(entries.entries.find((x) => x.type === 'text')?.text).toBe('ab')
})
test('non-rendering events advance the sequence cursor without mutating prior state', () => {
  const empty = initialChatState()
  const entries = applyChatEvent(
    empty,
    event({ type: 'turn_start', turn: 1, model: 'fixture' }, 10),
  )
  expect(
    applyChatEvent(
      entries,
      event({ type: 'text', turn: 1, delta: 'stale' }, 9),
    ),
  ).toBe(entries)
  expect(
    applyChatEvent(empty, event({ type: 'text', turn: 1, delta: 'fresh' }, 9))
      .entries[0],
  ).toMatchObject({ type: 'text', text: 'fresh' })
  for (const body of [
    {
      type: 'tool_end',
      turn: 1,
      callId: 'missing',
      name: 'Read',
      isError: false,
      content: '',
      durationMs: 1,
    },
    { type: 'question_resolved', qid: 'missing', cancelled: true },
  ] satisfies ChatEventBody[]) {
    const next = applyChatEvent(entries, event(body, 11))
    expect(applyChatEvent(next, event({ type: 'approved' }, 11))).toBe(next)
  }
})
test.each(['done', 'cancelled', 'error'])(
  'terminal %s closes only unfinished tools of its turn',
  (stopReason) => {
    const entries = [
      event(
        {
          type: 'tool_start',
          turn: 1,
          callId: 'a',
          name: 'Read',
          label: 'read',
        },
        1,
      ),
      event(
        {
          type: 'tool_start',
          turn: 2,
          callId: 'b',
          name: 'Read',
          label: 'read',
        },
        2,
      ),
      event({ type: 'turn_end', turn: 1, stopReason, previewOk: null }, 3),
    ].reduce(applyChatEvent, initialChatState())
    expect(entries.entries[0]).toMatchObject({ running: false, isError: true })
    expect(entries.entries[1]).toMatchObject({ type: 'tool', running: true })
  },
)
test('derived thread starts with its attribution', async () => {
  const { readFile } = await import('node:fs/promises')
  const source = await readFile(
    new URL('../../src/chat/ThreadEntry.tsx', import.meta.url),
    'utf8',
  )
  expect(
    source.startsWith(
      '// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.',
    ),
  ).toBe(true)
})
test('activity tool labels and durations are localized', async () => {
  const { toolNameLabel } = await import('../../src/chat/tool-meta.ts')
  const { formatDuration } = await import('../../src/lib/intl.ts')
  expect(toolNameLabel('Write')).toBe('نوشتن فایل')
  expect(toolNameLabel('mcp__sketch__api_spec')).toBe('مستندات سرویس')
  expect(toolNameLabel('unknown')).toBe('ابزار')
  expect(formatDuration(2800)).toBe('۲٫۸ ث')
})

test('waiting shows until the turn produces output', () => {
  const waiting = applyChatEvent(
    initialChatState(),
    event({ type: 'waiting', turn: 2 }),
  )
  expect(waiting.entries[0]).toMatchObject({ type: 'waiting', turn: 2 })
  for (const output of [
    { type: 'text', turn: 2, delta: 'a' },
    { type: 'tool_start', turn: 2, callId: 'x', name: 'Read', label: '' },
    { type: 'turn_end', turn: 2, stopReason: 'end_turn', previewOk: null },
  ] satisfies ChatEventBody[]) {
    expect(
      applyChatEvent(waiting, event(output, 2)).entries.some(
        (entry) => entry.type === 'waiting',
      ),
    ).toBe(false)
  }
})

test('scope warnings and item outcomes stay out of the transcript without splitting text', () => {
  let entries = applyChatEvent(
    initialChatState(),
    event({ type: 'text', turn: 2, delta: 'Summary' }),
  )
  entries = applyChatEvent(
    entries,
    event(
      {
        type: 'scope_warning',
        turn: 2,
        outside: [{ file: 'files/Outside.tsx', lines: [] }],
        reverted: ['Title'],
      },
      2,
    ),
  )
  entries = applyChatEvent(
    entries,
    event({ type: 'items_outcome', turn: 2, items: [{ n: 1, done: true }] }, 3),
  )
  expect(entries.entries).toHaveLength(1)
  expect(entries.lastSeq).toBe(3)
  entries = applyChatEvent(
    entries,
    event({ type: 'text', turn: 2, delta: ' done' }, 4),
  )
  expect(entries.entries).toHaveLength(1)
  expect(entries.entries[0]).toMatchObject({
    type: 'text',
    text: 'Summary done',
  })
})

test('manual_edit projects to a restorable manual entry outside activity groups', () => {
  const entries = applyChatEvent(
    initialChatState(),
    event({
      type: 'manual_edit',
      turn: 2,
      file: 'a.tsx',
      oldText: 'قدیم',
      newText: 'تازه',
    }),
  )
  expect(entries.entries[0]).toMatchObject({
    type: 'manual',
    turn: 2,
    text: 'متن «قدیم» به «تازه» تغییر کرد.',
  })
  expect(groupThreadEntries(entries.entries)).toMatchObject([
    { kind: 'entry', entry: { type: 'manual', turn: 2 } },
  ])
})

test('tray event metadata survives text updates and deduplicates replayed events', () => {
  let entries = applyChatEvent(
    initialChatState(),
    event({ type: 'turn_start', turn: 1, model: 'fake-1', base: 0 }),
  )
  entries = applyChatEvent(
    entries,
    event(
      {
        type: 'manual_edit',
        turn: 2,
        file: 'a.tsx',
        oldText: 'a',
        newText: 'b',
      },
      2,
    ),
  )
  entries = applyChatEvent(
    entries,
    event({ type: 'text', turn: 3, delta: 'Summary' }, 3),
  )
  expect(entries.trayEvents?.map((e) => e.type)).toEqual([
    'turn_start',
    'manual_edit',
  ])
  expect(
    applyChatEvent(
      entries,
      event(
        {
          type: 'manual_edit',
          turn: 2,
          file: 'a.tsx',
          oldText: 'a',
          newText: 'b',
        },
        2,
      ),
    ),
  ).toBe(entries)
})

test('turn-end dividers retain their event timestamp', () => {
  const entries = applyChatEvent(initialChatState(), {
    ...event({
      type: 'turn_end',
      turn: 1,
      stopReason: 'done',
      previewOk: true,
    }),
    at: 450,
  })
  expect(entries.entries[0]).toMatchObject({ type: 'divider', at: 450 })
})

test('the reducer joins turn starts with ends and leaves running turns open', async () => {
  const entries = [
    { ...event({ type: 'turn_start', turn: 1, model: 'fixture' }, 1), at: 0 },
    {
      ...event(
        { type: 'turn_end', turn: 1, stopReason: 'done', previewOk: true },
        2,
      ),
      at: 450,
    },
    { ...event({ type: 'turn_start', turn: 2, model: 'fixture' }, 3), at: 600 },
  ].reduce(applyChatEvent, initialChatState())
  expect(entries.timing).toEqual(
    new Map([
      [1, { startedAt: 0, endedAt: 450 }],
      [2, { startedAt: 600, endedAt: null }],
    ]),
  )
  expect(initialChatState().timing).toEqual(new Map())
})

test('pendingQuestion returns the last unresolved question, including older open questions', async () => {
  const { pendingQuestion } = await import('../../src/chat/chat-state.ts')
  let entries = [
    event({ type: 'question', turn: 1, qid: 'first', questions: [] }, 1),
    event({ type: 'question', turn: 2, qid: 'second', questions: [] }, 2),
    event({ type: 'question', turn: 3, qid: 'third', questions: [] }, 3),
    event({ type: 'question_resolved', qid: 'third', cancelled: true }, 4),
  ].reduce(applyChatEvent, initialChatState())
  expect(pendingQuestion(entries.entries)?.qid).toBe('second')
  entries = applyChatEvent(
    entries,
    event({ type: 'question_resolved', qid: 'second', answers: {} }, 5),
  )
  expect(pendingQuestion(entries.entries)?.qid).toBe('first')
  entries = applyChatEvent(
    entries,
    event({ type: 'question_resolved', qid: 'first', cancelled: true }, 6),
  )
  expect(pendingQuestion(entries.entries)).toBeNull()
})

test('the reducer merges outcomes by turn and item with the latest outcome winning', async () => {
  const entries = [
    event(
      {
        type: 'items_outcome',
        turn: 1,
        items: [
          { n: 1, done: true },
          { n: 2, done: false },
        ],
      },
      1,
    ),
    event({ type: 'items_outcome', turn: 2, items: [{ n: 1, done: true }] }, 2),
    event(
      { type: 'items_outcome', turn: 1, items: [{ n: 1, done: false }] },
      3,
    ),
  ].reduce(applyChatEvent, initialChatState())
  expect(entries.outcomes).toEqual(
    new Map([
      [
        1,
        new Map([
          [1, false],
          [2, false],
        ]),
      ],
      [2, new Map([[1, true]])],
    ]),
  )
  expect(initialChatState().outcomes).toEqual(new Map())
})

test('turnFiles keeps successful file tools in first-seen order with the last change winning', async () => {
  const { turnFiles } = await import('../../src/chat/chat-state.ts')
  const entries: ChatStateModule.ChatEntry[] = [
    {
      key: '1',
      callId: '1',
      type: 'tool',
      turn: 1,
      name: 'Write',
      label: 'a.tsx',
      running: false,
      isError: false,
    },
    {
      key: '2',
      callId: '2',
      type: 'tool',
      turn: 1,
      name: 'Edit',
      label: 'b.tsx',
      running: false,
      isError: false,
    },
    {
      key: '3',
      callId: '3',
      type: 'tool',
      turn: 1,
      name: 'delete_file',
      label: 'a.tsx',
      running: false,
      isError: false,
    },
    {
      key: '4',
      callId: '4',
      type: 'tool',
      turn: 1,
      name: 'Write',
      label: 'failed.tsx',
      running: false,
      isError: true,
    },
    {
      key: '5',
      callId: '5',
      type: 'tool',
      turn: 1,
      name: 'Write',
      label: 'running.tsx',
      running: true,
    },
    {
      key: '6',
      callId: '6',
      type: 'tool',
      turn: 2,
      name: 'Write',
      label: 'other.tsx',
      running: false,
      isError: false,
    },
    {
      key: '7',
      callId: '7',
      type: 'tool',
      turn: 1,
      name: 'Read',
      label: 'read.tsx',
      running: false,
      isError: false,
    },
    {
      key: '8',
      callId: '8',
      type: 'tool',
      turn: 1,
      name: 'Write',
      label: 'c.tsx',
      running: false,
      isError: false,
    },
  ]
  expect(turnFiles(entries, 1)).toEqual([
    { path: 'a.tsx', change: 'delete' },
    { path: 'b.tsx', change: 'edit' },
    { path: 'c.tsx', change: 'write' },
  ])
  expect(turnFiles(entries, 3)).toEqual([])
})

test('files row renders once for nonzero files and never for an empty turn', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { TurnFiles } = await import('../../src/chat/Transcript.tsx')
  const render = (files: Parameters<typeof TurnFiles>[0]['files']) =>
    renderToStaticMarkup(
      createElement(TurnFiles, { files, onOpenPreview() {} }),
    )
  expect(render([])).toBe('')
  const html = render(
    Array.from({ length: 13 }, (_, n) => ({
      path: `src/${n}.tsx`,
      change: 'edit' as const,
    })),
  )
  expect(html.match(/data-testid="turn-files"/g)).toHaveLength(1)
  expect(html).toContain('۱۳ فایل تغییر کرد')
  expect(html).not.toContain('فایل‌های این نوبت')
})

test('the post-tool answer stays normal prose and adjacent deltas keep its entry key', () => {
  const entries = [
    event(
      {
        type: 'tool_start',
        turn: 1,
        callId: 'e',
        name: 'Edit',
        label: 'a.tsx',
      },
      1,
    ),
    event(
      {
        type: 'tool_end',
        turn: 1,
        callId: 'e',
        name: 'Edit',
        isError: false,
        content: 'Updated.',
        durationMs: 10,
      },
      2,
    ),
    event({ type: 'text', turn: 1, delta: 'با' }, 3),
    event({ type: 'text', turn: 1, delta: 'شه.' }, 4),
    event(
      { type: 'turn_end', turn: 1, stopReason: 'end_turn', previewOk: true },
      5,
    ),
  ].reduce(applyChatEvent, initialChatState())
  expect(entries.entries.filter((entry) => entry.type === 'text')).toEqual([
    { key: 's3', type: 'text', turn: 1, text: 'باشه.' },
  ])
  expect(
    groupThreadEntries(entries.entries)
      .filter((row) => row.kind === 'entry')
      .map((row) => row.key),
  ).toEqual(['s3', 's5'])
})

test('turn actions label copy and restore and expose terminal status', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { ThreadEntry } = await import('../../src/chat/ThreadEntry.tsx')
  const html = renderToStaticMarkup(
    createElement(ThreadEntry, {
      entry: {
        key: 'd',
        type: 'divider',
        turn: 1,
        stopReason: 'cancelled',
        previewOk: false,
        at: 0,
      },
      answer: 'پاسخ نهایی',
      restorableTurns: [1],
      onRestore() {},
    }),
  )
  expect(html).toContain('data-testid="turn-divider"')
  expect(html).toContain('aria-label="کپی پاسخ"')
  expect(html).toContain('aria-label="بازگردانی این نسخه"')
  expect(html).toContain('<span>لغو شد</span>')
  expect(html).toContain('<span>پیش‌نمایش خطا دارد</span>')
})

test('runState is idle without an active turn or terminal error', async () => {
  const { runState } = await import('../../src/chat/chat-state.ts')
  expect(runState({ activeTurn: null, entries: [], connected: true })).toBe(
    'idle',
  )
})

test('runState is running while a turn is active even after a previous error', async () => {
  const { runState } = await import('../../src/chat/chat-state.ts')
  const entries = applyChatEvent(
    initialChatState(),
    event({ type: 'turn_end', turn: 1, stopReason: 'error', previewOk: null }),
  )
  expect(
    runState({ activeTurn: 2, entries: entries.entries, connected: true }),
  ).toBe('running')
})

test('runState gives an unresolved question precedence over running', async () => {
  const { runState } = await import('../../src/chat/chat-state.ts')
  const entries = applyChatEvent(
    initialChatState(),
    event({ type: 'question', turn: 1, qid: 'q', questions: [] }),
  )
  expect(
    runState({ activeTurn: 1, entries: entries.entries, connected: true }),
  ).toBe('waiting')
})

test('runState uses only the last ended divider for an idle error', async () => {
  const { runState } = await import('../../src/chat/chat-state.ts')
  let entries = applyChatEvent(
    initialChatState(),
    event({ type: 'turn_end', turn: 1, stopReason: 'error', previewOk: null }),
  )
  expect(
    runState({ activeTurn: null, entries: entries.entries, connected: true }),
  ).toBe('error')
  entries = applyChatEvent(
    entries,
    event(
      { type: 'turn_end', turn: 2, stopReason: 'done', previewOk: true },
      2,
    ),
  )
  expect(
    runState({ activeTurn: null, entries: entries.entries, connected: true }),
  ).toBe('idle')
})

test('runState gives reconnection precedence over every other state', async () => {
  const { runState } = await import('../../src/chat/chat-state.ts')
  const entries = [
    event(
      { type: 'turn_end', turn: 1, stopReason: 'error', previewOk: null },
      1,
    ),
    event({ type: 'question', turn: 2, qid: 'q', questions: [] }, 2),
  ].reduce(applyChatEvent, initialChatState())
  for (const activeTurn of [null, 2]) {
    expect(
      runState({ activeTurn, entries: entries.entries, connected: false }),
    ).toBe('reconnecting')
  }
})

test('activity titles cover waiting, live tools, writing, reviewing and every terminal state', async () => {
  const { summarizeActivity } = await import('../../src/chat/ActivityGroup.tsx')
  const tool = {
    key: 't',
    callId: 't',
    type: 'tool' as const,
    turn: 1,
    name: 'Read',
    label: 'read.tsx',
    running: false,
  }
  const timing = { startedAt: 1000, endedAt: 121000 }
  expect(
    summarizeActivity(
      [{ key: 'w', type: 'waiting', turn: 1 }],
      'running',
      false,
    ).title,
  ).toEqual(['در انتظار نوبت اجرا'])
  expect(
    summarizeActivity([{ ...tool, running: true }], 'running', false).title,
  ).toEqual(['در حال کار', 'خواندن فایل'])
  expect(summarizeActivity([], 'running', true).title).toEqual([
    'در حال کار',
    'در حال نوشتن',
  ])
  expect(summarizeActivity([], 'running', false).title).toEqual([
    'در حال کار',
    'در حال بررسی',
  ])
  expect(summarizeActivity([tool], 'succeeded', false, timing).title).toEqual([
    'کار کرد',
    '۲ دقیقه',
    '۱ فایل خوانده شد',
  ])
  expect(summarizeActivity([tool], 'succeeded', false).title).toEqual([
    '۱ فایل خوانده شد',
  ])
  expect(summarizeActivity([tool], 'failed', false, timing)).toMatchObject({
    title: ['کار کرد', '۲ دقیقه', '۱ فایل خوانده شد'],
    description: 'ناموفق',
    running: false,
  })
  expect(summarizeActivity([tool], 'inactive', false).title).toEqual([
    '۱ فایل خوانده شد',
  ])
  expect(summarizeActivity([], 'inactive', false).title).toEqual(['فعالیت'])
})

test('activity counts are ordered by kind, capped at two and include failed calls', async () => {
  const { summarizeActivity } = await import('../../src/chat/ActivityGroup.tsx')
  const tools = ['Write', 'Grep', 'Read', 'Glob', 'Read', 'api_spec'].map(
    (name, n) => ({
      key: String(n),
      callId: String(n),
      label: name,
      type: 'tool' as const,
      turn: 1,
      name,
      running: false,
      isError: n === 0,
    }),
  )
  expect(
    summarizeActivity(tools, 'succeeded', false, {
      startedAt: 0,
      endedAt: 1000,
    }),
  ).toMatchObject({
    title: ['کار کرد', '۱ ثانیه', '۲ فایل خوانده شد', '۲ جستجو'],
    description: '۱ ناموفق',
    failed: 1,
  })
  expect(
    summarizeActivity(
      [{ key: 'r', type: 'reasoning', turn: 1, text: 'thinking' }],
      'inactive',
      false,
    ).title,
  ).toEqual(['فعالیت'])
  expect(
    summarizeActivity(
      [{ key: 'm', type: 'text', turn: 1, text: 'message' }],
      'inactive',
      false,
    ).title,
  ).toEqual(['۱ پیام'])
})

test('traceStatus only exposes running tools and failed entries', async () => {
  const { traceStatus } = await import('../../src/chat/ActivityGroup.tsx')
  const entry = {
    key: 't',
    callId: 't',
    type: 'tool' as const,
    turn: 1,
    name: 'Read',
    label: 'read.tsx',
    running: false,
  }
  expect(traceStatus({ ...entry, running: true })).toBe('running')
  expect(traceStatus({ ...entry, isError: true })).toBe('error')
  expect(traceStatus(entry)).toBeUndefined()
  expect(traceStatus({ key: 'e', turn: 1, type: 'error' })).toBe('error')
})

test('finished activity renders Persian summary numbers as plain text', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { ActivityGroup } = await import('../../src/chat/ActivityGroup.tsx')
  const html = renderToStaticMarkup(
    createElement(ActivityGroup, {
      entries: [
        {
          key: 't',
          callId: 't',
          type: 'tool',
          turn: 1,
          name: 'Read',
          label: 'read.tsx',
          running: false,
        },
      ],
      state: 'succeeded',
      writing: false,
      timing: { startedAt: 0, endedAt: 121000 },
      renderEntry: () => null,
      shotUrl: (file) => file,
    }),
  )
  expect(html).toContain('<bdi>۲ دقیقه و ۱ ثانیه</bdi>')
  expect(html).not.toContain('sr-only">۲</span>')
  expect(html).not.toContain('NaN')
})

test('user briefs render compact markdown and preserve attachment-only filename rows', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { ThreadEntry } = await import('../../src/chat/ThreadEntry.tsx')
  const html = renderToStaticMarkup(
    createElement(ThreadEntry, {
      entry: {
        key: 'u',
        type: 'user',
        steered: false,
        turn: 1,
        text: '# شرح محصول: **لیست کوپن‌ها**\n\nاز `code` استفاده کنید.',
        attachments: [{ id: 'a', name: 'brief.md' }],
      },
      restorableTurns: [],
      onRestore() {},
    }),
  )
  expect(html).toContain('<h1>شرح محصول: <strong>لیست کوپن‌ها</strong></h1>')
  expect(html).toContain('<code>code</code>')
  expect(html).not.toContain('**')
  expect(html).toContain('data-compact="true"')
  expect(html).toMatch(
    /data-testid="message-tiles"[\s\S]*?brief<\/span><span[^>]*>\.md/,
  )
})

test('one replay cursor protects lifecycle, preview revisions, timing and outcomes together', () => {
  const start = applyChatEvent(initialChatState(), {
    ...event({ type: 'turn_start', turn: 1, model: 'fixture' }),
    at: 100,
  })
  const log = [
    event({ type: 'waiting', turn: 1 }, 2),
    event({ type: 'items_outcome', turn: 1, items: [{ n: 1, done: true }] }, 3),
    {
      ...event(
        { type: 'turn_end', turn: 1, stopReason: 'done', previewOk: true },
        4,
      ),
      at: 500,
    },
    event({ type: 'approved' }, 5),
    event(
      {
        type: 'manual_edit',
        turn: 2,
        file: 'a.tsx',
        oldText: 'a',
        newText: 'b',
      },
      6,
    ),
    event({ type: 'restored', turn: 1 }, 7),
  ]
  const state = log.reduce(applyChatEvent, start)
  expect(state).toMatchObject({
    lastSeq: 7,
    activeTurn: null,
    approved: true,
    endedTurns: [1, 2],
    headTurn: 1,
    restored: 1,
    edits: 1,
    writes: 0,
    lastEnd: { n: 1, writes: 0, turn: 1 },
  })
  expect(state.timing.get(1)).toEqual({ startedAt: 100, endedAt: 500 })
  expect(start.timing.get(1)).toEqual({ startedAt: 100, endedAt: null })
  expect(start.outcomes.size).toBe(0)
  expect(state.outcomes.get(1)?.get(1)).toBe(true)
  expect(log.reduce(applyChatEvent, state)).toBe(state)
  expect(state.entries.map((entry) => entry.key)).toEqual([
    's4',
    's5',
    's6',
    's7',
  ])
})

test('partial outcomes retain completed items when another item is reported later', async () => {
  const state = [
    event({ type: 'items_outcome', turn: 1, items: [{ n: 1, done: true }] }, 1),
    event(
      { type: 'items_outcome', turn: 1, items: [{ n: 2, done: false }] },
      2,
    ),
  ].reduce(applyChatEvent, initialChatState())
  expect([...state.outcomes.get(1)!]).toEqual([
    [1, true],
    [2, false],
  ])
  expect(state.outcomes.get(1)?.get(3)).toBeUndefined()
})

test('transcript renders a parent-owned chat projection without a router or side panel provider', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { Transcript } = await import('../../src/chat/Transcript')
  const html = renderToStaticMarkup(
    createElement(Transcript, {
      chatId: 'fixture',
      state: initialChatState(),
      onRestore: async () => {},
      onRetry: async () => {},
      onOpenPreview() {},
      shotUrl: (file) => file,
    }),
  )
  expect(html).toContain('پیام خود را بنویسید تا ساخت صفحه شروع شود.')
  expect(html).toContain('aria-busy="false"')
})
