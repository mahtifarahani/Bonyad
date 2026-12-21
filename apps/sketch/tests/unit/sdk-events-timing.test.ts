import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { expect, test } from 'vitest'

import {
  mapSdkMessage,
  newTurnMapState,
} from '../../server/chats/sdk-events.ts'

const message = (value: unknown) => value as SDKMessage
const stream = (event: unknown) =>
  message({ type: 'stream_event', event, parent_tool_use_id: null })

test('tool durations count from the tool block start', () => {
  const state = newTurnMapState(1, '/demo')
  let now = 0
  state.now = () => now
  mapSdkMessage(
    stream({
      type: 'content_block_start',
      index: 0,
      content_block: {
        type: 'tool_use',
        id: 'read-1',
        name: 'Read',
        input: {},
      },
    }),
    state,
  )

  now = 50
  expect(
    mapSdkMessage(stream({ type: 'content_block_stop', index: 0 }), state)[0],
  ).toMatchObject({
    type: 'tool_start',
    callId: 'read-1',
  })

  now = 100
  const [event] = mapSdkMessage(
    message({
      type: 'user',
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: 'read-1',
            content: 'file contents',
          },
        ],
      },
    }),
    state,
  )
  expect(event).toMatchObject({
    type: 'tool_end',
    callId: 'read-1',
    durationMs: 100,
  })
})
