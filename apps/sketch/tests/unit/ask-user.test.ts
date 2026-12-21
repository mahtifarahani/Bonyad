import type { AskQuestion, ChatEventBody } from '../../shared/protocol.ts'

import { afterEach, expect, test, vi } from 'vitest'

import { QuestionBroker } from '../../server/tools/ask-user.ts'

const questions: AskQuestion[] = [
  { question: 'Which?', options: [{ label: 'A' }, { label: 'B' }] },
]
afterEach(() => vi.useRealTimers())
function setup(timeoutMs?: number) {
  const events: { chat: string; body: ChatEventBody }[] = []
  const broker = new QuestionBroker({
    timeoutMs,
    emit: (chat, body) => events.push({ chat, body }),
  })
  return { broker, events }
}
function qid(events: ReturnType<typeof setup>['events']) {
  const body = events[0]!.body
  if (body.type !== 'question') throw new Error('missing question')
  return body.qid
}
test('emits a question and resolves with the answers', async () => {
  const { broker, events } = setup()
  const wait = broker.ask('chat', 3, questions, new AbortController().signal)
  expect(events[0]).toEqual({
    chat: 'chat',
    body: { type: 'question', turn: 3, qid: expect.any(String), questions },
  })
  expect(broker.answer('other', qid(events), {})).toBe(false)
  expect(broker.answer('chat', qid(events), { '0': 'A' })).toBe(true)
  await expect(wait).resolves.toEqual({ '0': 'A' })
  expect(events[1]!.body).toEqual({
    type: 'question_resolved',
    qid: qid(events),
    answers: { '0': 'A' },
  })
  expect(broker.answer('chat', qid(events), {})).toBe(false)
})
test('a timeout resolves as all skipped', async () => {
  vi.useFakeTimers()
  const { broker, events } = setup(50)
  const wait = broker.ask('chat', 1, questions, new AbortController().signal)
  await vi.advanceTimersByTimeAsync(50)
  await expect(wait).resolves.toEqual({})
  expect(events[1]!.body).toEqual({
    type: 'question_resolved',
    qid: qid(events),
    answers: {},
  })
  expect(broker.answer('chat', qid(events), {})).toBe(false)
})
test('abort cancels the wait', async () => {
  const { broker, events } = setup()
  const controller = new AbortController()
  const wait = broker.ask('chat', 1, questions, controller.signal)
  controller.abort()
  await expect(wait).rejects.toThrow('cancelled')
  expect(events[1]!.body).toMatchObject({
    type: 'question_resolved',
    cancelled: true,
  })
})
test('already aborted signals do not leave a pending question', async () => {
  const { broker, events } = setup()
  await expect(
    broker.ask('chat', 1, questions, AbortSignal.abort()),
  ).rejects.toThrow('cancelled')
  expect(events).toEqual([])
})
test('cancelAll cancels only questions for that chat', async () => {
  const { broker, events } = setup()
  const first = broker.ask('chat', 1, questions, new AbortController().signal)
  const second = broker.ask('other', 1, questions, new AbortController().signal)
  broker.cancelAll('chat')
  await expect(first).rejects.toThrow('cancelled')
  const body = events[1]!.body
  if (body.type !== 'question') throw new Error('missing question')
  expect(broker.answer('other', body.qid, {})).toBe(true)
  await expect(second).resolves.toEqual({})
})
test.each([
  { invalid: [], message: 'ask at least 1 question' },
  {
    invalid: Array(5).fill(questions[0]),
    message: 'ask at most 3 questions; drop 2',
  },
  {
    invalid: [questions[0]!, { question: '?', options: [] }],
    message:
      'question 2 has 0 options; give 2 to 6 options, or drop the question',
  },
  {
    invalid: [{ question: '?', options: Array(7).fill({ label: 'A' }) }],
    message:
      'question 1 has 7 options; give 2 to 6 options, or drop the question',
  },
])(
  'refuses invalid counts with a precise fix: $message',
  async ({ invalid, message }) => {
    const { broker, events } = setup()
    await expect(
      broker.ask('chat', 1, invalid, new AbortController().signal),
    ).rejects.toThrow(message)
    expect(events).toEqual([])
  },
)

test('one option gets a one-sentence fix naming the question', async () => {
  const { broker, events } = setup()
  await expect(
    broker.ask(
      'chat',
      1,
      [questions[0]!, { question: '?', options: [{ label: 'A' }] }],
      new AbortController().signal,
    ),
  ).rejects.toThrow(
    'question 2 has 1 option; give 2 to 6 options, or drop the question',
  )
  expect(events).toEqual([])
})

test('resolves a published question as cancelled if its emission throws', async () => {
  const events: ChatEventBody[] = []
  const broker = new QuestionBroker({
    emit: (_chat, body) => {
      events.push(body)
      if (body.type === 'question') throw new Error('emit failed')
    },
  })
  await expect(
    broker.ask('chat', 1, questions, new AbortController().signal),
  ).rejects.toThrow('emit failed')
  expect(events[1]).toEqual({
    type: 'question_resolved',
    qid: (events[0] as { qid: string }).qid,
    cancelled: true,
  })
  expect(broker.answer('chat', (events[0] as { qid: string }).qid, {})).toBe(
    false,
  )
})

test('clamps configured timeout to ten minutes', async () => {
  vi.useFakeTimers()
  const { broker } = setup(900_000)
  const wait = broker.ask('chat', 1, questions, new AbortController().signal)
  await vi.advanceTimersByTimeAsync(600_000)
  await expect(wait).resolves.toEqual({})
})

test('does not emit a second resolution if a synchronous answer precedes an emission error', async () => {
  const events: ChatEventBody[] = []
  const broker = new QuestionBroker({
    emit: (chat, body) => {
      events.push(body)
      if (body.type === 'question') {
        broker.answer(chat, body.qid, { '0': 'A' })
        throw new Error('emit failed')
      }
    },
  })
  await expect(
    broker.ask('chat', 1, questions, new AbortController().signal),
  ).resolves.toEqual({
    '0': 'A',
  })
  expect(
    events.filter((body) => body.type === 'question_resolved'),
  ).toHaveLength(1)
})

test('four questions get a one-sentence fix', async () => {
  const { broker } = setup()
  await expect(
    broker.ask(
      'chat',
      1,
      Array(4).fill(questions[0]),
      new AbortController().signal,
    ),
  ).rejects.toThrow('ask at most 3 questions; drop 1')
})

test('multi, free text and skipped answers round-trip', async () => {
  const { broker, events } = setup()
  const choices = [
    { ...questions[0]!, multi: true, default: 'A' },
    { ...questions[0]!, question: 'Other?', default: 'B' },
    { ...questions[0]!, question: 'Skip?', default: 'A' },
  ]
  const wait = broker.ask('chat', 1, choices, new AbortController().signal)
  const answers = { 'Which?': ['A', 'B'], 'Other?': 'My own text' }
  broker.answer('chat', qid(events), answers)
  await expect(wait).resolves.toEqual(answers)
  expect(events[0]!.body).toMatchObject({ questions: choices })
  expect(events[1]!.body).toMatchObject({ answers })
})
