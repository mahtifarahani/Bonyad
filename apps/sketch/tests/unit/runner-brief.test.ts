import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'

test('copy tools use the first user event as the brief, not a later follow-up', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'sketch-runner-brief-'))
  try {
    const store = new ChatStore(join(temp, 'chats'))
    for (const id of ['brief', 'empty'])
      store.create({ id, model: 'fake', createdAt: 0 })
    store.append('brief', { type: 'waiting', turn: 1 })
    store.append('brief', {
      type: 'user',
      turn: 1,
      text: 'نمودار روند',
      steered: false,
    })
    store.append('brief', {
      type: 'user',
      turn: 2,
      text: 'Change a column',
      steered: false,
    })
    const runner = new Runner({
      store,
      metrics: new MetricsStore(join(temp, 'metrics')),
      questions: new QuestionBroker({ emit() {} }),
      agent: () => {
        throw new Error('This test must not open a model')
      },
      previewOrigin: 'http://localhost',
    })
    expect(runner.toolDeps().briefOf?.('brief')).toBe('نمودار روند')
    expect(runner.toolDeps().briefOf?.('empty')).toBe('')
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
})
