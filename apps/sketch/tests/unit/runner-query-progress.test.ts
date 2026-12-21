import type { AnyFn } from '../mock-types.ts'
import type {
  HookCallback,
  Options,
  SDKMessage,
} from '@anthropic-ai/claude-agent-sdk'

import { expect, test, vi } from 'vitest'

import { ChatQuery } from '../../server/agent/sdk.ts'

const stub = vi.hoisted(() => ({ query: vi.fn<AnyFn>() }))
vi.mock('@anthropic-ai/claude-agent-sdk', () => ({ query: stub.query }))

test('parallel tools stay busy through post-tool work and denied/error tool results also unpause', async () => {
  let options!: Options
  const existing = vi.fn<() => Promise<object>>(async () => ({}))
  const messages = ['a', 'b', 'denied'].map(
    (id) =>
      ({
        type: 'user',
        message: {
          content: [
            { type: 'tool_result', tool_use_id: id, is_error: id === 'denied' },
          ],
        },
      }) as SDKMessage,
  )
  const close = vi.fn<AnyFn>()
  stub.query.mockImplementation((input) => {
    options = input.options
    return {
      close,
      async *[Symbol.asyncIterator]() {
        yield* messages
      },
    }
  })
  const chat = new ChatQuery(
    { hooks: { PreToolUse: [{ hooks: [existing] }] } },
    'first',
  )
  const progress = vi.fn<AnyFn>()
  chat.onProgress = progress
  const start = async (id: string) => {
    for (const matcher of options.hooks!.PreToolUse!)
      for (const hook of matcher.hooks)
        await hook(
          {
            hook_event_name: 'PreToolUse',
            tool_use_id: id,
            tool_name: 'mcp__sketch__check_preview',
          } as Parameters<HookCallback>[0],
          id,
          { signal: new AbortController().signal },
        )
  }
  try {
    await start('a')
    await start('b')
    expect(existing).toHaveBeenCalledTimes(2)
    expect(progress.mock.calls).toEqual([[true], [true]])
    const iterator = chat.messages()[Symbol.asyncIterator]()
    await iterator.next()
    expect(progress).toHaveBeenLastCalledWith(true)
    await iterator.next()
    expect(progress).toHaveBeenLastCalledWith(false)
    await start('denied')
    expect(progress).toHaveBeenLastCalledWith(true)
    await iterator.next()
    expect(progress).toHaveBeenLastCalledWith(false)
  } finally {
    await chat.close()
  }
  expect(chat.onProgress).toBeUndefined()
  expect(close).toHaveBeenCalledOnce()
})
