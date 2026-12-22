import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { expect, test } from 'vitest'

import {
  inputTokensWithCache,
  mapSdkMessage,
  newTurnMapState,
  replayUuid,
} from '../../server/chats/sdk-events.ts'

const message = (m: unknown) => m as SDKMessage
const stream = (event: unknown) =>
  message({ type: 'stream_event', event, parent_tool_use_id: null })
const result = (subtype = 'success') =>
  message({
    type: 'result',
    subtype,
    errors: ['failed'],
    num_turns: 2,
    usage: { input_tokens: 10, output_tokens: 5 },
  })
test('text deltas become separate text runs around tool calls and thinking becomes reasoning', () => {
  const s = newTurnMapState(1, '/demo')
  const text = stream({
    type: 'content_block_delta',
    delta: { type: 'text_delta', text: 'hi' },
  })
  expect(mapSdkMessage(text, s)).toEqual([
    { type: 'text', turn: 1, delta: 'hi' },
  ])
  expect(
    mapSdkMessage(
      stream({
        type: 'content_block_delta',
        delta: { type: 'thinking_delta', thinking: 'hmm' },
      }),
      s,
    ),
  ).toEqual([{ type: 'reasoning', turn: 1, delta: 'hmm' }])
  expect(
    mapSdkMessage(
      message({
        type: 'assistant',
        message: {
          content: [{ type: 'tool_use', id: 'a', name: 'Read', input: {} }],
        },
      }),
      s,
    )[0]?.type,
  ).toBe('tool_start')
  expect(mapSdkMessage(text, s)[0]?.type).toBe('text')
  expect(
    mapSdkMessage(message({ ...text, parent_tool_use_id: 'child' }), s),
  ).toEqual([])
  expect(mapSdkMessage(message({ type: 'unknown' }), s)).toEqual([])
})
test('tool input fragments build the stripped tool name and relative label', () => {
  const s = newTurnMapState(1, '/demo')
  expect(
    mapSdkMessage(
      stream({
        type: 'content_block_start',
        index: 0,
        content_block: { type: 'tool_use', id: 'w', name: 'Write', input: {} },
      }),
      s,
    ),
  ).toEqual([])
  mapSdkMessage(
    stream({
      type: 'content_block_delta',
      index: 0,
      delta: {
        type: 'input_json_delta',
        partial_json: '{"file_path":"/demo/files/a.tsx"}',
      },
    }),
    s,
  )
  expect(
    mapSdkMessage(stream({ type: 'content_block_stop', index: 0 }), s),
  ).toEqual([
    {
      type: 'tool_start',
      turn: 1,
      callId: 'w',
      name: 'Write',
      label: 'files/a.tsx',
      input: { file_path: '/demo/files/a.tsx' },
    },
  ])
  expect(
    mapSdkMessage(
      message({
        type: 'assistant',
        message: {
          content: [
            {
              type: 'tool_use',
              id: 'c',
              name: 'mcp__sketch__delete_file',
              input: { path: 'files/old.tsx' },
            },
          ],
        },
      }),
      s,
    )[0],
  ).toMatchObject({ name: 'delete_file', label: 'files/old.tsx' })
})
test('tool result matches call id with bounded content, duration and screenshot', () => {
  const s = newTurnMapState(2, '/demo')
  s.now = () => 100
  mapSdkMessage(
    message({
      type: 'assistant',
      message: {
        content: [
          {
            type: 'tool_use',
            id: 'x',
            name: 'mcp__sketch__screenshot',
            input: {},
          },
        ],
      },
    }),
    s,
  )
  s.now = () => 140
  const [e] = mapSdkMessage(
    message({
      type: 'user',
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: 'x',
            content: 'saved screenshot 3-1.png ' + 'x'.repeat(3000),
          },
        ],
      },
    }),
    s,
  )
  expect(e).toMatchObject({
    type: 'tool_end',
    callId: 'x',
    name: 'screenshot',
    durationMs: 40,
    shot: '3-1.png',
  })
  expect(e?.type === 'tool_end' && e.content.length).toBe(2048)
})
test.each([
  ['success', 'end_turn', undefined],
  [
    'error_max_turns',
    'error',
    'turn stopped after 80 steps, send a message to continue',
  ],
  ['error_during_execution', 'error', 'failed'],
])('result %s maps stop reason', (subtype, stopReason, error) => {
  expect(
    mapSdkMessage(result(subtype), newTurnMapState(1, '/demo'))[0],
  ).toMatchObject({
    type: 'turn_end',
    stopReason,
    ...(error ? { error } : {}),
  })
})
test('merged steers wait for replay UUIDs and sum per-result usage', () => {
  const s = newTurnMapState(1, '/demo')
  s.pending.add('first')
  s.pending.add('steer')
  mapSdkMessage(
    message({
      type: 'user',
      isReplay: true,
      uuid: 'first',
      message: { content: 'prompt' },
    }),
    s,
  )
  // Tool results (even bearing the UUID) never acknowledge the steer.
  mapSdkMessage(
    message({
      type: 'user',
      uuid: 'steer',
      message: {
        content: [{ type: 'tool_result', tool_use_id: 'x', content: 'ok' }],
      },
    }),
    s,
  )
  expect(mapSdkMessage(result(), s)).toEqual([])
  mapSdkMessage(
    message({
      type: 'user',
      isReplay: true,
      uuid: 'steer',
      message: { content: 'steer' },
    }),
    s,
  )
  expect(mapSdkMessage(result(), s)).toHaveLength(1)
  expect(s).toMatchObject({ inputTokens: 20, outputTokens: 10 })
})

test('first prompt and mid-turn steer can share a single result', () => {
  const s = newTurnMapState(1, '/demo')
  s.pending.add('first')
  s.pending.add('steer')
  for (const uuid of ['first', 'steer'])
    mapSdkMessage(
      message({
        type: 'user',
        isReplay: true,
        uuid,
        message: { content: uuid },
      }),
      s,
    )
  expect(mapSdkMessage(result(), s)).toEqual([
    { type: 'turn_end', turn: 1, stopReason: 'end_turn', previewOk: null },
  ])
})

test('an SDK success envelope marked is_error still ends with error', () => {
  expect(
    mapSdkMessage(
      message({
        type: 'result',
        subtype: 'success',
        is_error: true,
        result: 'Authentication failed',
        num_turns: 0,
        usage: { input_tokens: 0, output_tokens: 0 },
      }),
      newTurnMapState(1, '/demo'),
    )[0],
  ).toMatchObject({
    type: 'turn_end',
    stopReason: 'error',
    error: 'Authentication failed',
  })
})

test('steps count model requests by message_start', () => {
  const s = newTurnMapState(1, '/demo')
  for (let i = 0; i < 3; i++)
    mapSdkMessage(
      message({
        type: 'stream_event',
        parent_tool_use_id: null,
        event: { type: 'message_start', message: {} },
      }),
      s,
    )
  mapSdkMessage(result(), s)
  expect(s.steps).toBe(3)
})

test('relative Write targets use canonical demo paths', () => {
  const state = newTurnMapState(1, '/demo')
  expect(
    mapSdkMessage(
      message({
        type: 'assistant',
        message: {
          content: [
            {
              type: 'tool_use',
              id: 'relative',
              name: 'Write',
              input: { file_path: './files/./Page.tsx' },
            },
          ],
        },
      }),
      state,
    )[0],
  ).toMatchObject({ label: 'files/Page.tsx' })
})

test.each([
  [{ input_tokens: 7 }, 7],
  [
    {
      input_tokens: 7,
      cache_read_input_tokens: 11,
      cache_creation_input_tokens: 13,
    },
    31,
  ],
  [
    {
      input_tokens: 0,
      cache_read_input_tokens: 11,
      cache_creation_input_tokens: 13,
    },
    24,
  ],
  [
    {
      input_tokens: 7,
      cache_read_input_tokens: null,
      cache_creation_input_tokens: null,
    },
    7,
  ],
])(
  'cache-inclusive inputs count uncached, read and creation tokens: %j',
  (usage, expected) => {
    expect(inputTokensWithCache(usage)).toBe(expected)
  },
)

test.each([
  [
    {
      type: 'user',
      isReplay: true,
      uuid: 'steer',
      message: { content: 'next' },
    },
    'steer',
  ],
  [
    {
      type: 'user',
      isReplay: false,
      uuid: 'steer',
      message: { content: 'next' },
    },
    undefined,
  ],
  [{ type: 'user', uuid: 'steer', message: { content: 'next' } }, undefined],
  [{ type: 'user', isReplay: true, message: { content: 'next' } }, undefined],
  [
    { type: 'user', isReplay: true, uuid: 'steer', message: { content: [] } },
    undefined,
  ],
  [
    { type: 'assistant', uuid: 'steer', message: { content: 'next' } },
    undefined,
  ],
])('only replayed text acknowledges a pushed UUID: %j', (input, expected) => {
  expect(replayUuid(message(input))).toBe(expected)
})

test('result accounting includes both cache reads and cache creation', () => {
  const state = newTurnMapState(1, '/demo')
  mapSdkMessage(
    message({
      type: 'result',
      subtype: 'success',
      usage: {
        input_tokens: 7,
        cache_read_input_tokens: 11,
        cache_creation_input_tokens: 13,
        output_tokens: 5,
      },
    }),
    state,
  )
  expect(state).toMatchObject({ inputTokens: 31, outputTokens: 5 })
})
