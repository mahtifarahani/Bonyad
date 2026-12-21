import type { AnyFn } from '../mock-types.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, expect, test, vi } from 'vitest'

import {
  applyWaivers,
  designLine,
  normaliseQuote,
} from '../../server/lint/waivers.ts'
import { fakeFiles, greenReport } from './runner-ports.ts'

const root = await mkdtemp(join(tmpdir(), 'waivers-'))
vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))

const { Runner } = await import('../../server/chats/runner.ts')
const { ChatStore } = await import('../../server/chats/store.ts')
const { MetricsStore } = await import('../../server/metrics/store.ts')
const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
const { formatReport, reportErrorLines } =
  await import('../../server/preview/report.ts')

afterAll(async () => {
  vi.unstubAllEnvs()
  await rm(root, { recursive: true, force: true })
})

const CHART =
  'design: files/Chart.tsx:12: status bars must match the status chip colours.'
const OTHER = 'design: files/Chart.tsx:30: a legend is not allowed.'
const CLIPPED = 'layout: files/Chart.tsx: text is clipped.'
const SAID = 'نه میخوام استثنائا همه اینا آبی بشه'

function setup() {
  const store = new ChatStore(join(root, 'chats'))
  const lint = vi.fn<AnyFn>().mockResolvedValue([CHART, OTHER, CLIPPED])
  const metrics = new MetricsStore(join(root, 'metrics'))
  const runner = new Runner({
    files: fakeFiles(),
    lint,
    preview: {
      checkPreview: vi.fn<AnyFn>().mockResolvedValue(greenReport),
      sweepPreview: vi.fn<AnyFn>().mockResolvedValue(greenReport),
      capturePreview: vi.fn<AnyFn>(),
      screenshotPreview: vi.fn<AnyFn>(),
    },
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => ({}) as SketchAgent,
    previewOrigin: '',
  } as never)
  const id = `waive-${Math.random().toString(36).slice(2)}`
  store.create({ id, model: 'fake', createdAt: 0 })
  metrics.record(id, { kind: 'created', sessionId: id, model: 'fake', at: 0 })
  store.append(id, { type: 'user', turn: 1, text: SAID, steered: false })
  return { store, runner, id, waive: runner.toolDeps().waive! }
}

test('the quote check ignores spacing, Arabic letter forms and zero-width joiners', () => {
  expect(normaliseQuote('همه  اینا‌ آبي بشه')).toBe(
    normaliseQuote('همه اینا آبی بشه'),
  )
  expect(designLine('- /orders: copy defect, not yours: design: a: b')).toBe(
    'design: a: b',
  )
  expect(designLine('bars are wrong')).toBe('design: bars are wrong')
})

test('a waiver needs the person’s own words, not an invented or auto-sent quote', () => {
  const { waive, store, id } = setup()
  expect(() => waive(id, CHART, 'the person said blue is fine')).toThrow(
    /only the person/i,
  )
  expect(() => waive(id, CHART, 'ا')).toThrow(/only the person/i)
  store.append(id, {
    type: 'user',
    turn: 1,
    text: 'invented by the agent',
    steered: false,
    auto: true,
  })
  expect(() => waive(id, CHART, 'invented by the agent')).toThrow(
    /only the person/i,
  )
  expect(store.get(id)!.waivers ?? []).toEqual([])
  waive(id, CHART, 'استثنائا  همه اینا آبي')
  expect(store.get(id)!.waivers).toHaveLength(1)
})

test('a layout error is never waived', () => {
  const { waive, id } = setup()
  expect(() => waive(id, CLIPPED, SAID)).toThrow(/cannot be waived/)
  expect(() => waive(id, `/orders: ${CLIPPED}`, SAID)).toThrow(
    /cannot be waived/,
  )
})

test('a waived design error leaves the report and the gate, others stay, and a later turn keeps it', async () => {
  const { runner, store, waive, id } = setup()
  const before = await runner.check(id)
  expect(before.ok).toBe(false)
  expect(before.buildErrors).toEqual([CHART, OTHER, CLIPPED])

  waive(id, CHART.replace(':12:', ':99:'), SAID)
  const after = await runner.check(id)
  expect(after.buildErrors).toEqual([OTHER, CLIPPED])
  expect(after.ok).toBe(false)
  expect(after.info).toEqual([
    'waived by the person: files/Chart.tsx: status bars must match the status chip colours.',
  ])
  expect(reportErrorLines(after).join('\n')).not.toContain('chip colours')
  expect(formatReport(after)).toContain(
    'info: waived by the person: files/Chart.tsx:',
  )

  store.update(id, { turns: 2 })
  const reloaded = new ChatStore(join(root, 'chats'))
  await reloaded.load()
  expect(reloaded.get(id)!.waivers).toHaveLength(1)
  expect((await runner.check(id)).buildErrors).toEqual([OTHER, CLIPPED])
})

test('when only waived errors remain the report is green', () => {
  const report = { ...greenReport, ok: false, buildErrors: [CHART] }
  const waived = applyWaivers(report, [{ key: 'x', error: CHART, quote: SAID }])
  expect(waived.ok).toBe(false)
  const done = applyWaivers(report, [
    { key: CHART.replace(/:12(?=: )/, ''), error: CHART, quote: SAID },
  ])
  expect(done).toMatchObject({ ok: true, buildErrors: [] })
})
