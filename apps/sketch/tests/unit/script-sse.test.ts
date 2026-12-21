import { expect, test } from 'vitest'

import { readSse } from '../../scripts/sse.ts'

test('script SSE decoding preserves split UTF-8 and frames across every byte boundary', async () => {
  const bytes = new TextEncoder().encode(
    ': connected\n\nevent: chat\ndata: {"text":"الف"}\n\ndata: {"turn":2}\n\n',
  )
  for (let split = 1; split < bytes.length; split++) {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, split))
        controller.enqueue(bytes.slice(split))
        controller.close()
      },
    })
    const events = []
    for await (const event of readSse(stream.getReader())) events.push(event)
    expect(events).toEqual([{ text: 'الف' }, { turn: 2 }])
  }
})

test('script SSE decoding retains JSON failures instead of silently losing events', async () => {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('data: invalid\n\n'))
      controller.close()
    },
  })
  await expect(async () => {
    for await (const event of readSse(stream.getReader())) void event
  }).rejects.toThrow(SyntaxError)
})
