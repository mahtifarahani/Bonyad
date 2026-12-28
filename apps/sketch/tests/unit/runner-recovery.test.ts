import type { AnyFn } from '../mock-types.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'
import type { ChatQuery } from '../../server/agent/sdk.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'
import { fakeFiles } from './runner-ports.ts'

let root: string, store: ChatStore, metrics: MetricsStore, runner: Runner
let script: (
  input: Parameters<SketchAgent['open']>[0],
) => AsyncGenerator<SDKMessage>
let pushed: string[]
let interrupt: () => void
const open = vi.fn<SketchAgent['open']>(
  (input: Parameters<SketchAgent['open']>[0]) =>
    ({
      firstUuid: 'first',
      resumeFailed: false,
      push(text: string) {
        pushed.push(text)
        return `steer-${pushed.length}`
      },
      close: vi.fn<AnyFn>().mockResolvedValue(undefined),
      async interrupt() {
        interrupt?.()
      },
      messages: () => script(input),
    }) as unknown as ChatQuery,
)
const success = {
  type: 'result',
  subtype: 'success',
  usage: { input_tokens: 1, output_tokens: 1 },
} as SDKMessage
const replay = (uuid: string) =>
  ({
    type: 'user',
    isReplay: true,
    uuid,
    message: { role: 'user', content: 'text' },
  }) as SDKMessage

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'runner-recovery-'))
  store = new ChatStore(join(root, 'chats'))
  metrics = new MetricsStore(join(root, 'metrics'))
  for (const id of ['chat', 'other']) {
    store.create({ id, model: 'fake', createdAt: 0 })
    metrics.record(id, { kind: 'created', sessionId: id, model: 'fake', at: 0 })
  }
  pushed = []
  script = async function* () {
    yield replay('first')
    yield success
  }
  runner = new Runner({
    files: fakeFiles(),
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => ({ open }) as unknown as SketchAgent,
    previewOrigin: '',
    maxActive: 1,
  })
})
afterEach(async () => {
  await runner.close()
  await rm(root, { recursive: true, force: true })
  vi.restoreAllMocks()
  open.mockClear()
})

test('a finalization throw still closes the query, frees the slot and settles idle', async () => {
  const original = metrics.record.bind(metrics)
  vi.spyOn(metrics, 'record').mockImplementation((id, event) => {
    if (id === 'chat' && event.kind === 'turn_end')
      throw new Error('metric disk failure')
    return original(id, event)
  })
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  await runner.send('chat', 'first')
  await runner.idle('chat')
  expect(open.mock.results[0].value.close).toHaveBeenCalledOnce()
  expect(runner.running('chat')).toBe(false)
  await runner.send('other', 'next')
  await runner.idle('other')
  expect(store.events('other').at(-1)).toMatchObject({ stopReason: 'end_turn' })
  expect(error).toHaveBeenCalledWith('Chat runner failed', expect.any(Error))
})

test('init plugin_errors are logged instead of silently ignored', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  script = async function* () {
    yield {
      type: 'system',
      subtype: 'init',
      session_id: 'sdk',
      claude_code_version: 'test',
      plugin_errors: [{ type: 'plugin-load-error', plugin: 'broken' }],
    } as unknown as SDKMessage
    yield replay('first')
    yield success
  }
  await runner.send('chat', 'first')
  await runner.idle('chat')
  expect(warn).toHaveBeenCalledWith('SDK plugin errors', [
    { type: 'plugin-load-error', plugin: 'broken' },
  ])
})

test('an MCP server that did not connect is reported', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const down = { name: 'bonyad-ui', status: 'failed' }
  script = async function* () {
    yield {
      type: 'system',
      subtype: 'init',
      session_id: 'sdk',
      claude_code_version: 'test',
      mcp_servers: [{ name: 'sketch', status: 'connected' }, down],
    } as unknown as SDKMessage
    yield replay('first')
    yield success
  }
  await runner.send('chat', 'first')
  await runner.idle('chat')
  expect(error).toHaveBeenCalledWith('MCP servers not connected', [down])
})

test('cancel re-queues an un-echoed steer but does not replay one that was consumed', async () => {
  let fail!: () => void
  const wait = new Promise<void>((resolve) => {
    fail = resolve
  })
  interrupt = fail
  script = async function* () {
    yield replay('first')
    await wait
    yield replay('steer-1')
    yield success
  }
  await runner.send('chat', 'first')
  await runner.send('chat', 'consumed')
  await runner.send('chat', 'unconsumed')
  await runner.cancel('chat')
  await runner.idle('chat')
  expect(store.get('chat')).toMatchObject({
    queueHeld: true,
    pendingMessages: [{ text: 'unconsumed' }],
  })
  expect(store.events('chat').at(-1)).toMatchObject({
    type: 'waiting',
    turn: 2,
  })
})

test('an error result ends the turn even with a pending steer and replays it next', async () => {
  let fail!: () => void
  const wait = new Promise<void>((resolve) => {
    fail = resolve
  })
  script = async function* (input) {
    yield replay('first')
    if (input.first === 'first') {
      await wait
      yield {
        type: 'result',
        subtype: 'error_during_execution',
        errors: ['model error'],
        usage: { input_tokens: 1, output_tokens: 1 },
      } as SDKMessage
    } else yield success
  }
  await runner.send('chat', 'first')
  await runner.send('chat', 'retry this')
  fail()
  await runner.idle('chat')
  expect(open.mock.calls.map(([input]) => input.first)).toEqual([
    'first',
    'retry this',
  ])
  expect(
    store
      .events('chat')
      .filter((e) => e.type === 'turn_end')
      .map((e) => e.stopReason),
  ).toEqual(['error', 'end_turn'])
})
