import type { SketchAgent } from '../../server/agent/agent.ts'
import type { ChatQuery } from '../../server/agent/sdk.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { readEnv } from '../../server/env.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'
import { fakeFiles } from './runner-ports.ts'

const message = (value: unknown) => value as SDKMessage
const stream = (event: unknown) => message({ type: 'stream_event', event })
const replay = message({
  type: 'user',
  uuid: 'first',
  isReplay: true,
  message: { content: 'first' },
})
const success = message({
  type: 'result',
  subtype: 'success',
  usage: { input_tokens: 30, output_tokens: 9 },
})
function controlledQuery() {
  let wake = () => {}
  let closed = false
  const pending: SDKMessage[] = []
  const close = vi.fn<() => Promise<void>>(async () => {
    closed = true
    wake()
  })
  return {
    firstUuid: 'first',
    push: vi.fn<() => string>(() => 'steer'),
    close,
    interrupt: close,
    onProgress: undefined as ChatQuery['onProgress'],
    emit(...messages: SDKMessage[]) {
      pending.push(...messages)
      wake()
    },
    async *messages() {
      while (!closed) {
        const next = pending.shift()
        if (next) yield next
        else
          await new Promise<void>((resolve) => {
            wake = resolve
          })
      }
    },
  }
}
let root: string, store: ChatStore, metrics: MetricsStore, runner: Runner
const newRunner = (stallMs: number) =>
  new Runner({
    files: fakeFiles(),
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => ({ open }) as unknown as SketchAgent,
    previewOrigin: '',
    maxActive: 1,
    stallMs,
  })
let queries: ReturnType<typeof controlledQuery>[]
const open = vi.fn<() => ChatQuery>(() => {
  const query = controlledQuery()
  queries.push(query)
  return query as unknown as ChatQuery
})
beforeEach(async () => {
  vi.useFakeTimers()
  root = await mkdtemp(join(tmpdir(), 'runner-stall-'))
  store = new ChatStore(join(root, 'chats'))
  metrics = new MetricsStore(join(root, 'metrics'))
  for (const id of ['chat', 'other']) {
    store.create({ id, model: 'fake', createdAt: 0 })
    metrics.record(id, { kind: 'created', sessionId: id, model: 'fake', at: 0 })
  }
  queries = []
  runner = newRunner(100)
})
afterEach(async () => {
  await runner.close()
  await rm(root, { recursive: true, force: true })
  vi.useRealTimers()
  vi.unstubAllEnvs()
  open.mockClear()
})
const drain = () => vi.advanceTimersByTimeAsync(0)
const ends = (id = 'chat') =>
  store.events(id).filter((e) => e.type === 'turn_end')

test('a silent query errors, closes, releases its slot and allows another send', async () => {
  await runner.send('chat', 'first')
  await runner.send('other', 'waiting for slot')
  await vi.advanceTimersByTimeAsync(100)
  await runner.idle('chat')
  expect(ends()).toEqual([
    expect.objectContaining({
      stopReason: 'error',
      error: 'Model stalled: no SDK progress for 100 ms',
    }),
  ])
  expect(queries[0].close).toHaveBeenCalledOnce()
  expect(store.get('chat')?.queueHeld).not.toBe(true)
  expect(queries).toHaveLength(2)
  queries[1].emit(replay, success)
  await drain()
  await runner.idle('other')
  await runner.send('chat', 'recover')
  queries[2].emit(replay, success)
  await drain()
  await runner.idle('chat')
  expect(ends().at(-1)).toMatchObject({ stopReason: 'end_turn', turn: 2 })
})

test('a stalled turn requeues an un-echoed steer without holding its queue', async () => {
  await runner.send('chat', 'first')
  queries[0].emit(replay)
  await drain()
  await runner.send('chat', 'unconsumed')
  await vi.advanceTimersByTimeAsync(100)
  expect(ends()[0]).toMatchObject({ stopReason: 'error' })
  expect(open.mock.calls).toHaveLength(2)
  expect(
    store
      .events('chat')
      .filter((e) => e.type === 'user')
      .map((e) => (e.type === 'user' ? [e.text, e.steered] : [])),
  ).toEqual([
    ['first', false],
    ['unconsumed', true],
  ])
  queries[1].emit(replay, success)
  await drain()
  await runner.idle('chat')
  expect(ends().at(-1)).toMatchObject({ stopReason: 'end_turn' })
  expect(store.get('chat')).toMatchObject({ pendingMessages: [] })
})

test('all SDK messages, including partial stream and tool progress, reset the watchdog', async () => {
  await runner.send('chat', 'first')
  for (const event of [
    replay,
    stream({
      type: 'content_block_delta',
      delta: { type: 'text_delta', text: 'hi' },
    }),
    message({
      type: 'tool_progress',
      tool_use_id: 't',
      elapsed_time_seconds: 1,
    }),
  ]) {
    await vi.advanceTimersByTimeAsync(90)
    queries[0].emit(event)
    await drain()
    expect(ends()).toEqual([])
  }
  await vi.advanceTimersByTimeAsync(99)
  expect(ends()).toEqual([])
  await vi.advanceTimersByTimeAsync(1)
  await runner.idle('chat')
  expect(ends()[0]).toMatchObject({ stopReason: 'error' })
})

test.each(['check_preview', 'screenshot', 'ask_user'])(
  'the watchdog pauses for a long %s and resumes after it',
  async () => {
    await runner.send('chat', 'first')
    queries[0].onProgress?.(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(ends()).toEqual([])
    queries[0].onProgress?.(false)
    await vi.advanceTimersByTimeAsync(99)
    expect(ends()).toEqual([])
    await vi.advanceTimersByTimeAsync(1)
    await runner.idle('chat')
    expect(ends()[0]).toMatchObject({ stopReason: 'error' })
  },
)

test.each(['0', '-1', 'invalid', 'Infinity'])(
  'invalid stall interval %s uses the default',
  async (value) => {
    await runner.close()
    runner = newRunner(
      readEnv({
        AGENT_BASE_URL: 'https://x/v1',
        AGENT_MODEL: 'm',
        SKETCH_STALL_MS: value,
      }).stallMs,
    )
    await runner.send('chat', 'first')
    await vi.advanceTimersByTimeAsync(179999)
    expect(ends()).toEqual([])
    await vi.advanceTimersByTimeAsync(1)
    await runner.idle('chat')
    expect(ends()[0]).toMatchObject({
      error: 'Model stalled: no SDK progress for 180000 ms',
    })
  },
)

test('cancelled turns retain usage from partial requests without double counting assistant snapshots', async () => {
  await runner.send('chat', 'first')
  queries[0].emit(
    replay,
    stream({
      type: 'message_start',
      message: {
        id: 'a',
        usage: {
          input_tokens: 10,
          cache_read_input_tokens: 3,
          cache_creation_input_tokens: 2,
          output_tokens: 0,
        },
      },
    }),
    stream({
      type: 'message_delta',
      usage: { output_tokens: 4, input_tokens: null },
    }),
    message({
      type: 'assistant',
      message: {
        id: 'a',
        content: [],
        usage: {
          input_tokens: 10,
          cache_read_input_tokens: 3,
          cache_creation_input_tokens: 2,
          output_tokens: 4,
        },
      },
    }),
    stream({
      type: 'message_start',
      message: { id: 'b', usage: { input_tokens: 20, output_tokens: 0 } },
    }),
    stream({ type: 'message_delta', usage: { output_tokens: 2 } }),
  )
  await drain()
  await runner.cancel('chat')
  await runner.idle('chat')
  expect(ends()[0]).toMatchObject({ stopReason: 'cancelled' })
  expect(metrics.get('chat')?.turns[0]).toMatchObject({
    inputTokens: 35,
    outputTokens: 6,
  })
})

test('result usage replaces partial usage and normal completion leaves no watchdog', async () => {
  await runner.send('chat', 'first')
  queries[0].emit(
    replay,
    stream({
      type: 'message_start',
      message: { id: 'a', usage: { input_tokens: 10, output_tokens: 2 } },
    }),
    success,
  )
  await drain()
  await runner.idle('chat')
  expect(metrics.get('chat')?.turns[0]).toMatchObject({
    inputTokens: 30,
    outputTokens: 9,
  })
  await vi.advanceTimersByTimeAsync(1000)
  expect(ends()).toHaveLength(1)
  expect(ends()[0]).toMatchObject({ stopReason: 'end_turn' })
})

test('a new assistant message clears incomplete tool blocks rather than emitting a phantom tool', async () => {
  await runner.send('chat', 'first')
  queries[0].emit(
    replay,
    stream({ type: 'message_start', message: { id: 'a', usage: {} } }),
    stream({
      type: 'content_block_start',
      index: 0,
      content_block: { type: 'tool_use', id: 'stale', name: 'Read', input: {} },
    }),
    stream({ type: 'message_start', message: { id: 'b', usage: {} } }),
    stream({
      type: 'content_block_start',
      index: 0,
      content_block: { type: 'text', text: '' },
    }),
    stream({ type: 'content_block_stop', index: 0 }),
    success,
  )
  await drain()
  await runner.idle('chat')
  expect(store.events('chat').filter((e) => e.type === 'tool_start')).toEqual(
    [],
  )
})

test('a zero-usage cancellation result does not erase usage seen before Stop', async () => {
  await runner.send('chat', 'first')
  queries[0].emit(
    replay,
    stream({
      type: 'message_start',
      message: { id: 'a', usage: { input_tokens: 12, output_tokens: 0 } },
    }),
    stream({ type: 'message_delta', usage: { output_tokens: 3 } }),
  )
  await drain()
  queries[0].interrupt = vi.fn<() => Promise<void>>(async () => {
    queries[0].emit(
      message({
        type: 'result',
        subtype: 'error_during_execution',
        usage: { input_tokens: 0, output_tokens: 0 },
      }),
    )
  })
  await runner.cancel('chat')
  await drain()
  await runner.idle('chat')
  expect(ends()[0]).toMatchObject({ stopReason: 'cancelled' })
  expect(metrics.get('chat')?.turns[0]).toMatchObject({
    inputTokens: 12,
    outputTokens: 3,
  })
})

const retry = (status: number) =>
  message({ type: 'system', subtype: 'api_retry', error_status: status })

test.each([408, 429, 500, 502, 503, 529])(
  'a transient HTTP %s is left to the SDK retries and the turn can still finish',
  async (status) => {
    await runner.send('chat', 'first')
    queries[0].emit(replay, retry(status), success)
    await drain()
    await runner.idle('chat')
    expect(ends()[0]).toMatchObject({ stopReason: 'end_turn' })
  },
)

test.each([400, 401, 403, 404, 409])(
  'HTTP %s ends the turn at the first retry',
  async (status) => {
    await runner.send('chat', 'first')
    queries[0].emit(replay, retry(status), success)
    await drain()
    await runner.idle('chat')
    expect(ends()[0]).toMatchObject({
      stopReason: 'error',
      error: `Model request failed (HTTP ${status})`,
    })
  },
)

test('each compaction is counted for the read de-dup', async () => {
  const deps = runner.toolDeps()
  expect(deps.compactionsOf?.('chat')).toBe(0)
  await runner.send('chat', 'first')
  queries[0].emit(
    replay,
    message({ type: 'system', subtype: 'compact_boundary' }),
    message({ type: 'system', subtype: 'compact_boundary' }),
    success,
  )
  await drain()
  await runner.idle('chat')
  expect(deps.compactionsOf?.('chat')).toBe(2)
})
