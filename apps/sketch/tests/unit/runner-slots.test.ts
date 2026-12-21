import type { AnyFn } from '../mock-types.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'
import type { ChatQuery } from '../../server/agent/sdk.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test, vi } from 'vitest'

import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'
import { fakeFiles } from './runner-ports.ts'

test('slots wait FIFO, waiting cancellation makes no model call, idle queries close', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sdk-slots-'))
  const store = new ChatStore(join(dir, 'chats')),
    metrics = new MetricsStore(join(dir, 'metrics'))
  const opened: string[] = [],
    closed: string[] = []
  const finish = new Map<string, () => void>()
  const agent = {
    models: [{ id: 'fake' }],
    defaultModel: 'fake',
    open({ chatId }: { chatId: string }) {
      opened.push(chatId)
      let done!: () => void
      const wait = new Promise<void>((resolve) => {
        done = resolve
      })
      finish.set(chatId, done)
      return {
        firstUuid: chatId,
        push: () => 'steer',
        async close() {
          closed.push(chatId)
        },
        async interrupt() {
          done()
        },
        async *messages() {
          yield {
            type: 'user',
            isReplay: true,
            uuid: chatId,
            message: { content: 'first' },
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
  for (const id of ['one', 'two', 'three', 'four']) {
    store.create({ id, model: 'fake', createdAt: 0 })
    metrics.record(id, { kind: 'created', sessionId: id, model: 'fake', at: 0 })
  }
  const runner = new Runner({
    files: fakeFiles(),
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => agent,
    previewOrigin: '',
    maxActive: 1,
  })
  try {
    for (const id of ['one', 'two', 'three', 'four']) await runner.send(id, id)
    expect(opened).toEqual(['one'])
    expect(store.events('two').map((e) => e.type)).toEqual([
      'turn_start',
      'user',
      'waiting',
    ])
    await runner.cancel('three')
    await runner.idle('three')
    expect(store.events('three').at(-1)).toMatchObject({
      stopReason: 'cancelled',
    })
    finish.get('one')!()
    await runner.idle('one')
    await vi.waitFor(() => expect(opened).toEqual(['one', 'two']))
    finish.get('two')!()
    await runner.idle('two')
    await vi.waitFor(() => expect(opened).toEqual(['one', 'two', 'four']))
    finish.get('four')!()
    await runner.idle('four')
    expect(closed).toEqual(['one', 'two', 'four'])
  } finally {
    await runner.close()
    await rm(dir, { recursive: true, force: true })
  }
})

test('a send while the result iterator closes queues the next turn', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sdk-result-close-'))
  const store = new ChatStore(join(dir, 'chats')),
    metrics = new MetricsStore(join(dir, 'metrics'))
  store.create({ id: 'chat', model: 'fake', createdAt: 0 })
  metrics.record('chat', {
    kind: 'created',
    sessionId: 'chat',
    model: 'fake',
    at: 0,
  })
  let enter!: () => void, release!: () => void
  const entered = new Promise<void>((resolve) => {
    enter = resolve
  })
  const barrier = new Promise<void>((resolve) => {
    release = resolve
  })
  let opens = 0
  const agent = {
    open() {
      const first = ++opens === 1
      return {
        firstUuid: '00000000-0000-4000-8000-000000000001',
        push: vi.fn<AnyFn>(),
        close: vi.fn<AnyFn>().mockResolvedValue(undefined),
        async *messages() {
          yield {
            type: 'user',
            isReplay: true,
            uuid: '00000000-0000-4000-8000-000000000001',
            parent_tool_use_id: null,
            session_id: 'chat',
            message: { role: 'user', content: 'first' },
          } as SDKMessage
          try {
            yield {
              type: 'result',
              subtype: 'success',
              num_turns: 1,
              usage: { input_tokens: 10, output_tokens: 5 },
            } as SDKMessage
          } finally {
            if (first) {
              enter()
              await barrier
            }
          }
        },
      }
    },
  } as unknown as SketchAgent
  const runner = new Runner({
    files: fakeFiles(),
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => agent,
    previewOrigin: '',
  })
  try {
    await runner.send('chat', 'first')
    await entered
    expect(await runner.send('chat', 'late')).toEqual({
      turn: 2,
      steered: false,
    })
    release()
    await runner.idle('chat')
    expect(
      store
        .events('chat')
        .filter((e) => e.type === 'turn_end')
        .map((e) => e.turn),
    ).toEqual([1, 2])
  } finally {
    release()
    await runner.close()
    await rm(dir, { recursive: true, force: true })
  }
})
