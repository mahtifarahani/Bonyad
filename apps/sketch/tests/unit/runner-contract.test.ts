import type { AnyFn } from '../mock-types.ts'
import type * as AgreementModule from '../../server/chats/agreement.ts'
import type * as BeforeModule from '../../server/agreement/before.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'
import type { ChatQuery } from '../../server/agent/sdk.ts'
import type { TrayItem } from '../../shared/protocol.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, afterEach, beforeEach, expect, test, vi } from 'vitest'

import { fakeFiles, fakeLint, fakePreview } from './runner-ports.ts'

vi.mock('../../server/chats/agreement.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof AgreementModule>()),
  applyManualEdit: vi.fn<() => Promise<{ patched: boolean; file: string }>>(
    async () => ({ patched: true, file: 'example.tsx' }),
  ),
}))

const files = fakeFiles()
const root = await mkdtemp(join(tmpdir(), 'runner-contract-roots-'))
vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))

const { Runner } = await import('../../server/chats/runner.ts')
const { finalAgentText } = await import('../../server/chats/summary.ts')
const { ChatStore } = await import('../../server/chats/store.ts')
const { MetricsStore } = await import('../../server/metrics/store.ts')
const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
const { snapshotDir } = await import('../../server/paths.ts')

const { hideBefore } = await import('../../server/agreement/before.ts')

vi.mock('../../server/agreement/before.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof BeforeModule>()
  return {
    ...actual,
    hideBefore: vi.fn<typeof actual.hideBefore>(actual.hideBefore),
  }
})

afterAll(async () => {
  vi.unstubAllEnvs()
  await rm(root, { recursive: true, force: true })
})

const item: TrayItem = {
  n: 1,
  note: 'بزرگ‌تر',
  selection: [
    {
      id: 's',
      file: 'example.tsx',
      line: 2,
      col: 3,
      component: 'Button',
      tag: 'button',
      label: 'دکمه «افزودن»',
      snapshotTurn: 1,
    },
  ],
}

const ID = `contract-${process.pid}-${Date.now()}`
let dir: string
let firsts: string[]
let pushed: string[]
let efforts: (string | undefined)[]
let release: () => void
let gate: Promise<void>
let runner: InstanceType<typeof Runner>
let store: InstanceType<typeof ChatStore>

function hold() {
  gate = new Promise((resolve) => {
    release = resolve
  })
}

beforeEach(async () => {
  dir = await mkdtemp(join(root, 'case-'))
  vi.mocked(hideBefore).mockClear()
  firsts = []
  pushed = []
  efforts = []
  hold()
  release()
  store = new ChatStore(join(dir, 'chats'))
  const metrics = new MetricsStore(join(dir, 'metrics'))
  const agent = {
    open({ first, effort }: { first: string; effort?: string }) {
      firsts.push(first)
      efforts.push(effort)
      const wait = gate
      return {
        firstUuid: '00000000-0000-4000-8000-000000000001',
        push: vi.fn<(text: string) => string>((text: string) => {
          pushed.push(text)
          return `steer-uuid-${pushed.length}`
        }),
        close: vi.fn<AnyFn>().mockResolvedValue(undefined),
        interrupt: vi.fn<() => Promise<void>>(async () => release()),
        async *messages() {
          yield {
            type: 'user',
            isReplay: true,
            uuid: '00000000-0000-4000-8000-000000000001',
            parent_tool_use_id: null,
            session_id: ID,
            message: { role: 'user', content: first },
          } as SDKMessage
          await wait
          yield {
            type: 'result',
            subtype: 'success',
            num_turns: 1,
            usage: { input_tokens: 10, output_tokens: 5 },
          } as SDKMessage
        },
      } as unknown as ChatQuery
    },
  } as unknown as SketchAgent
  store.create({ id: ID, model: 'fake', createdAt: 0 })
  metrics.record(ID, { kind: 'created', sessionId: ID, model: 'fake', at: 0 })
  runner = new Runner({
    files,
    lint: fakeLint(),
    preview: fakePreview(true),
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => agent,
    previewOrigin: '',
  })
})

afterEach(async () => {
  release()
  await runner.close()
  await rm(dir, { recursive: true, force: true })
})

test('a message with items or attachments steers a running model turn like plain text', async () => {
  hold()
  await runner.send(ID, 'x')
  expect(await runner.send(ID, 'y')).toEqual({ turn: 1, steered: true })
  expect(await runner.send(ID, { text: '', items: [item] })).toEqual({
    turn: 1,
    steered: true,
  })
  expect(await runner.send(ID, { text: 'a', attachments: ['f1'] })).toEqual({
    turn: 1,
    steered: true,
  })
  const steered = store.events(ID).filter((e) => e.type === 'user' && e.steered)
  expect(steered).toHaveLength(3)
  expect(steered[1]).toMatchObject({ items: [{ note: 'بزرگ‌تر' }] })
  expect(pushed[1]).toContain('[selection]')
  expect(pushed[0]).toBe('y')
  release()
  await runner.idle(ID)
})

test('an item sent when steering is impossible is queued and the next turn carries it', async () => {
  hold()
  await runner.send(ID, 'x')
  await runner.send(ID, 'queued') // steers
  await runner.cancel(ID) // no live query to steer into any more
  await runner.idle(ID)
  release()
  expect(await runner.send(ID, { text: '', items: [item] })).toMatchObject({
    steered: false,
  })
  await runner.idle(ID)
  expect(firsts.at(-1)).toContain('[selection]')
})

test('a held queue keeps a body with items intact', async () => {
  hold()
  await runner.send(ID, 'x')
  await runner.send(ID, 'queued')
  await runner.cancel(ID)
  await runner.idle(ID)
  expect(store.get(ID)!.queueHeld).toBe(true)
  release()
  await runner.send(ID, { text: '', items: [item] })
  await runner.idle(ID)
  const users = store.events(ID).filter((e) => e.type === 'user')
  expect(
    users.some((e) => e.type === 'user' && e.items?.[0]?.note === 'بزرگ‌تر'),
  ).toBe(true)
})

test('a restored chat composes the restore note into the first prompt and records base', async () => {
  await runner.send(ID, 'one')
  await runner.idle(ID)
  await mkdir(snapshotDir(ID, 1), { recursive: true })
  try {
    await runner.restore(ID, 1)
    await runner.send(ID, 'two')
    await runner.idle(ID)
    expect(firsts.at(-1)).toMatch(/^\[note\] restored to turn 1/)
    const starts = store.events(ID).filter((e) => e.type === 'turn_start')
    expect(starts.at(-1)).toMatchObject({ turn: 2, base: 1 })
  } finally {
    await rm(join(snapshotDir(ID, 1), '..'), { recursive: true, force: true })
  }
})

test('manualEdit snapshots the next turn and appends manual_edit', async () => {
  await runner.send(ID, 'one')
  await runner.idle(ID)
  const result = await runner.manualEdit(ID, {
    selection: item.selection[0]!,
    oldText: 'افزودن',
    newText: 'ایجاد',
  })
  expect(result).toEqual({ patched: true, file: 'example.tsx', turn: 2 })
  expect(store.get(ID)!.turns).toBe(2)
  expect(files.snapshotTurn.mock.calls.at(-1)?.[1]).toBe(snapshotDir(ID, 2))
  expect(store.events(ID).at(-1)).toMatchObject({
    type: 'manual_edit',
    turn: 2,
    file: 'example.tsx',
    oldText: 'افزودن',
    newText: 'ایجاد',
  })
})

test('finalAgentText finds the agent summary below a manual-edit turn', () => {
  const at = 0
  expect(
    finalAgentText(
      [
        { seq: 1, at, type: 'text', turn: 1, delta: 'خلاصه ' },
        { seq: 2, at, type: 'text', turn: 1, delta: 'کار' },
        {
          seq: 3,
          at,
          type: 'manual_edit',
          turn: 2,
          file: 'a',
          oldText: 'x',
          newText: 'y',
        },
      ],
      2,
    ),
  ).toBe('خلاصه کار')
})

test('turn_start records the model and effort it ran with', async () => {
  store.update(ID, { effort: 'high' })
  await runner.send(ID, 'one')
  await runner.idle(ID)
  expect(efforts).toEqual(['high'])
  expect(store.events(ID).find((e) => e.type === 'turn_start')).toMatchObject({
    model: 'fake',
    effort: 'high',
  })
})

test('a message does not wait for its screenshot; the shot joins the stored item and the prompt follows', async () => {
  const { trackSnap } = await import('../../server/chats/pending-snaps.ts')
  await mkdir(snapshotDir(ID, 1), { recursive: true })
  try {
    let finish!: (shot: NonNullable<TrayItem['shot']>) => void
    trackSnap(
      ID,
      'ref-slow',
      new Promise((resolve) => {
        finish = resolve
      }),
    )
    const slow: TrayItem = {
      ...item,
      selection: [{ ...item.selection[0]!, id: 'ref-slow' }],
    }
    const started = Date.now()
    await runner.send(ID, { text: 'go', items: [slow] })
    expect(Date.now() - started).toBeLessThan(500)
    expect(
      store.events(ID).some((e) => e.type === 'user' && !e.items?.[0]?.shot),
    ).toBe(true)
    expect(firsts).toHaveLength(0)
    const shot = {
      snap: '0'.repeat(8) + '-0000-0000-0000-' + '0'.repeat(12),
      w: 10,
      h: 20,
    }
    finish(shot)
    await runner.idle(ID)
    expect(firsts).toHaveLength(1)
    expect(store.events(ID).find((e) => e.type === 'user_shots')).toMatchObject(
      {
        turn: 1,
        shots: [{ n: 1, shot }],
      },
    )
  } finally {
    await rm(join(snapshotDir(ID, 1), '..'), { recursive: true, force: true })
  }
})

test('send hides the before view without waiting for the hide to finish', async () => {
  let finish!: () => void
  vi.mocked(hideBefore).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  try {
    expect(await runner.send(ID, 'one')).toEqual({ turn: 1, steered: false })
    expect(hideBefore).toHaveBeenCalledWith(ID)
    await runner.idle(ID)
  } finally {
    finish()
  }
})

test('approval uses the last text block at or before the head, ignoring unscoped events', () => {
  const at = 0
  const events = [
    { seq: 1, at, type: 'text' as const, turn: 1, delta: 'narration' },
    {
      seq: 2,
      at,
      type: 'tool_start' as const,
      turn: 1,
      callId: 'c',
      name: 'Read',
      label: 'Read',
    },
    { seq: 3, at, type: 'text' as const, turn: 1, delta: 'final ' },
    { seq: 4, at, type: 'approved' as const },
    { seq: 5, at, type: 'text' as const, turn: 1, delta: 'summary' },
    {
      seq: 6,
      at,
      type: 'manual_edit' as const,
      turn: 2,
      file: 'a',
      oldText: 'x',
      newText: 'y',
    },
    { seq: 7, at, type: 'text' as const, turn: 3, delta: 'future' },
  ]
  expect(finalAgentText(events, 0)).toBe('')
  expect(finalAgentText([], 2)).toBe('')
  expect(finalAgentText(events, 1)).toBe('final summary')
  expect(finalAgentText(events, 2)).toBe('final summary')
  expect(finalAgentText(events, 3)).toBe('future')
})

test('a queued send returns only its future turn and steered flag', async () => {
  store.update(ID, {
    pendingMessages: [{ text: 'first in queue' }],
    queueHeld: true,
  })
  expect(await runner.send(ID, 'second in queue')).toEqual({
    turn: 2,
    steered: false,
  })
  await runner.idle(ID)
  expect(
    store
      .events(ID)
      .filter((event) => event.type === 'user')
      .map((event) => event.text),
  ).toEqual(['first in queue', 'second in queue'])
})
