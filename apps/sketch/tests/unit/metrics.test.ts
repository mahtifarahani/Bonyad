import type { PreviewReport } from '../../shared/protocol.ts'

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import {
  emptyMetrics,
  errorKey,
  reduceMetrics,
} from '../../server/metrics/metrics.ts'
import { MetricsStore } from '../../server/metrics/store.ts'

const report = (ok: boolean, buildErrors: string[] = []): PreviewReport => ({
  ok,
  buildErrors,
  runtimeErrors: [],
  consoleErrors: [],
  timedOut: false,
  empty: false,
})
test('tracks the first green preview and errors', () => {
  let m = emptyMetrics('a', 'model', 0)
  m = reduceMetrics(m, { kind: 'user', at: 1000 })
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 2000,
    report: report(false, ['Cannot find module x\n at…']),
  })
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 3000,
    report: report(false, ['A', 'Cannot find module x']),
  })
  m = reduceMetrics(m, { kind: 'preview', at: 5000, report: report(true) })
  m = reduceMetrics(m, { kind: 'preview', at: 9000, report: report(true) })
  expect(m.timeToFirstPreviewMs).toBe(4000)
  expect(m.errorsHit).toEqual(['Cannot find module x', 'A'])
  expect(m.errorsCleared).toBe(2)
  expect(errorKey(' \n  hello \n world')).toBe('hello')
})
test('tracks turn usage and unknown values', () => {
  let m = emptyMetrics('a', 'model', 0)
  m = reduceMetrics(m, { kind: 'turn_start', at: 0, turn: 1 })
  for (const name of ['edit_files', 'edit_files', 'screenshot'])
    m = reduceMetrics(m, { kind: 'tool', turn: 1, name })
  m = reduceMetrics(m, {
    kind: 'turn_end',
    at: 3000,
    turn: 1,
    steps: 2,
    usage: { inputTokens: 100, outputTokens: 20 },
    stopReason: 'end_turn',
  })
  expect(m.turns[0]).toMatchObject({
    turn: 1,
    startedAt: 0,
    endedAt: 3000,
    durationMs: 3000,
    steps: 2,
    toolCalls: { edit_files: 2, screenshot: 1 },
    inputTokens: 100,
    outputTokens: 20,
    stopReason: 'end_turn',
  })
  m = reduceMetrics(m, { kind: 'turn_start', at: 4, turn: 2 })
  expect(m.turns[1].steps).toBeNull()
  expect(m.turns[1].cost).toBeNull()
})
test('approval freezes message count', () => {
  let m = emptyMetrics('a', 'model', 0)
  m = reduceMetrics(m, { kind: 'user', at: 1 })
  m = reduceMetrics(m, { kind: 'approved', at: 2 })
  m = reduceMetrics(m, { kind: 'user', at: 3 })
  m = reduceMetrics(m, { kind: 'unapproved' })
  expect(m.userMessagesUntilApprove).toBe(1)
  expect(m.approvedAt).toBeNull()
})
test('store persists and reloads', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'metrics-'))
  try {
    const store = new MetricsStore(dir)
    const expected = store.record('a', {
      kind: 'created',
      at: 1,
      sessionId: 'a',
      model: 'm',
    })
    const other = new MetricsStore(dir)
    await other.load()
    expect(other.get('a')).toEqual(expected)
    expect(other.list()).toEqual([expected])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('steps to the first green preview are recorded per turn', () => {
  let m = emptyMetrics('a', 'model', 0)
  m = reduceMetrics(m, { kind: 'turn_start', at: 0, turn: 1 })
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 1,
    step: 2,
    report: report(false),
  })
  expect(m.turns[0].stepsToFirstGreen).toBeNull()
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 2,
    step: 4,
    report: report(true),
  })
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 3,
    step: 7,
    report: report(true),
  })
  expect(m.turns[0].stepsToFirstGreen).toBe(4)
  m = reduceMetrics(m, {
    kind: 'turn_end',
    at: 4,
    turn: 1,
    steps: 8,
    stopReason: 'end_turn',
  })
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 5,
    step: 9,
    report: report(true),
  })
  expect(m.turns[0].stepsToFirstGreen).toBe(4)
  m = reduceMetrics(m, { kind: 'turn_start', at: 6, turn: 2 })
  m = reduceMetrics(m, {
    kind: 'preview',
    at: 7,
    step: 1,
    report: report(true),
  })
  expect(m.turns.map((t) => t.stepsToFirstGreen)).toEqual([4, 1])
})

test('preview reports without a step remain compatible', () => {
  let m = emptyMetrics('a', 'model', 0)
  m = reduceMetrics(m, { kind: 'preview', at: 0, report: report(true) })
  m = reduceMetrics(m, { kind: 'turn_start', at: 1, turn: 1 })
  m = reduceMetrics(m, { kind: 'preview', at: 2, report: report(true) })
  expect(m.turns[0].stepsToFirstGreen).toBeNull()
})

test('records each user message time', () => {
  let m = emptyMetrics('a', 'model', 0)
  m = reduceMetrics(m, { kind: 'user', at: 5 })
  m = reduceMetrics(m, { kind: 'user', at: 9 })
  expect(m.userMessageAts).toEqual([5, 9])
  expect(m.firstUserAt).toBe(5)
})
