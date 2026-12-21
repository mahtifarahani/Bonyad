import type { SessionMetrics, TurnMetrics } from '../../shared/protocol.ts'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'

import { formatDuration } from '../../src/lib/intl.ts'
import { stopReasonLabel } from '../../src/lib/labels.ts'
import {
  compact,
  formatCostLocal,
  formatClock,
  formatCost,
  median,
  number,
  overviewKpis,
  percent,
  recurringErrors,
  sortSessions,
  timeAxis,
  tokensPerSession,
  toolGrid,
  toolKind,
  toolMix,
  totals,
  ttfpSeries,
  turnBars,
  turnTimeline,
  visibleErrors,
} from '../../src/metrics/format.ts'
import MetricsDetail from '../../src/metrics/MetricsDetail.tsx'

const session = (id: string, cost: number | null): SessionMetrics => ({
  cliVersion: null,
  sessionId: id,
  model: 'fake-1',
  createdAt: 1,
  approvedAt: null,
  firstUserAt: null,
  firstGreenPreviewAt: null,
  timeToFirstPreviewMs: cost,
  userMessages: 0,
  userMessagesUntilApprove: null,
  errorsHit: [],
  errorsCleared: 0,
  turns: [
    {
      turn: 1,
      startedAt: 1,
      endedAt: null,
      durationMs: null,
      steps: null,
      toolCalls: { test: 2 },
      inputTokens: null,
      outputTokens: 3,
      cost,
      stopReason: null,
    },
  ],
})
test('unknown cost remains unknown', () => expect(formatCost(null)).toBe('—'))
test('totals retain unknown values and sum known values', () => {
  const s = session('a', 0.1)
  s.turns.push({ ...s.turns[0]!, cost: 0.2, outputTokens: 4 })
  expect(totals(s)).toMatchObject({
    inputTokens: null,
    outputTokens: 7,
    cost: 0.30000000000000004,
  })
})
test('nulls sort last in both directions', () => {
  for (const dir of ['asc', 'desc'] as const)
    expect(
      sortSessions([session('a', null), session('b', 1)], 'cost', dir).map(
        (s) => s.sessionId,
      ),
    ).toEqual(['b', 'a'])
})
test('duration uses Persian digits', () => {
  expect(formatDuration(4200)).toBe('۴٫۲ ث')
  expect(formatDuration(125000)).toBe('۲ د ۵ ث')
})

test.each([
  ['end_turn', 'پایان عادی'],
  ['cancelled', 'لغو شد'],
  ['error', 'خطا'],
  ['interrupted', 'قطع شد'],
  ['step limit', 'سقف گام‌ها'],
  ['other', 'نامشخص'],
])('localizes stop reason %s', (reason, label) =>
  expect(stopReasonLabel(reason)).toBe(label),
)

const mk = (over: Partial<SessionMetrics>): SessionMetrics => ({
  ...session('x', null),
  createdAt: 0,
  timeToFirstPreviewMs: null,
  turns: [],
  ...over,
})
const turn = (over: Partial<TurnMetrics>): TurnMetrics => ({
  turn: 1,
  startedAt: 0,
  endedAt: null,
  durationMs: null,
  steps: null,
  toolCalls: {},
  inputTokens: null,
  outputTokens: null,
  cost: null,
  stopReason: null,
  ...over,
})

test('median', () => {
  expect(median([3, null, 1])).toBe(2)
  expect(median([5, 1, 3])).toBe(3)
  expect(median([])).toBeNull()
})
test('percent and compact', () => {
  expect(percent(0.5)).toBe('۵۰٪')
  expect(percent(null)).toBe('—')
  expect(compact(13235531)).toBe('۱۳٫۲\u00a0میلیون')
  expect(compact(87445)).toBe('۸۷٫۴\u00a0هزار')
  expect(compact(950)).toBe('۹۵۰')
})
test('formatCostLocal', () => {
  expect(formatCostLocal(null)).toBe('—')
  expect(formatCostLocal(0.25)).toBe('$۰.۲۵')
})
test('visibleErrors drops console format tokens', () =>
  expect(visibleErrors(['%o', ' %s ', 'Boom'])).toEqual(['Boom']))
test('recurringErrors counts sessions, not repeats', () => {
  const list = [
    ['A', 'B', '%o'],
    ['A', 'B'],
    ['A', 'C', '%o'],
  ].map((errorsHit) => mk({ errorsHit }))
  const kind = 'خطای اجرای پیش‌نمایش'
  expect(recurringErrors(list)).toEqual([
    { text: 'A', sessions: 3, kind },
    { text: 'B', sessions: 2, kind },
  ])
})
test('toolKind maps legacy names', () => {
  expect(toolKind('read_file')).toBe('read')
  expect(toolKind('edit_files')).toBe('edit')
  expect(toolKind('list_files')).toBe('search')
  expect(toolKind('zzz')).toBe('other')
})
const toolTurns = [
  turn({ turn: 1, toolCalls: { Read: 2, read_file: 1, Edit: 1 } }),
  turn({ turn: 2, toolCalls: { check_preview: 1 } }),
]
test('toolMix', () => {
  expect(toolMix(toolTurns)).toMatchObject([
    { kind: 'read', count: 3, share: 0.6 },
    { kind: 'edit', count: 1, share: 0.2 },
    { kind: 'check', count: 1, share: 0.2 },
  ])
  expect(toolMix([])).toEqual([])
})
test('toolGrid', () => {
  const g = toolGrid(toolTurns)
  expect(g.kinds.map((k) => k.kind)).toEqual(['read', 'edit', 'check'])
  expect(g.rows).toEqual([
    { turn: 1, counts: [3, 1, 0] },
    { turn: 2, counts: [0, 0, 1] },
  ])
  expect(g.max).toBe(3)
})
test('overviewKpis', () => {
  const a = mk({
    userMessages: 2,
    approvedAt: 10,
    userMessagesUntilApprove: 2,
    timeToFirstPreviewMs: 1000,
    turns: [turn({ inputTokens: 100, outputTokens: 5 })],
  })
  const b = mk({
    userMessages: 4,
    approvedAt: 20,
    userMessagesUntilApprove: 4,
    timeToFirstPreviewMs: 3000,
    turns: [turn({ inputTokens: 50 })],
  })
  expect(overviewKpis([a, b, mk({ userMessages: 1 }), mk({})])).toEqual({
    sessions: 4,
    started: 3,
    approved: 2,
    approvalRate: 2 / 3,
    ttfpMedianMs: 2000,
    ttfpCount: 2,
    messagesMedian: 3,
    inputTokens: 150,
    outputTokens: 5,
    cost: null,
    costCount: 0,
  })
})
test('ttfpSeries', () => {
  const r = ttfpSeries([
    mk({ createdAt: 10 * 3600e3, timeToFirstPreviewMs: 5, userMessages: 1 }),
    mk({ createdAt: 0, timeToFirstPreviewMs: 9, userMessages: 1 }),
    mk({ userMessages: 1 }),
  ])
  expect(r.points.map((p) => p.at)).toEqual([0, 10 * 3600e3])
  expect(r.missing).toBe(1)
  expect(r.domain).toEqual([-21600000, 57600000])
  expect(ttfpSeries([mk({ timeToFirstPreviewMs: 5 })]).domain).toEqual([
    -21600000, 21600000,
  ])
})
test('tokensPerSession keeps the last 30 with tokens', () => {
  const list = Array.from({ length: 32 }, (_, i) =>
    mk({
      sessionId: `s${i}`,
      createdAt: i + 1,
      turns: [turn({ inputTokens: i })],
    }),
  )
  const bars = tokensPerSession([...list, mk({ createdAt: 99 })])
  expect(bars).toHaveLength(30)
  expect(bars[0]!.input).toBe(2)
  expect(bars.at(-1)!.input).toBe(31)
})
test('timeAxis', () => {
  expect(timeAxis(99000)).toEqual({
    ticks: [0, 30000, 60000, 90000, 120000],
    end: 120000,
  })
  const t = timeAxis(2885974)
  expect(t.end).toBe(3000000)
  expect(t.ticks).toHaveLength(6)
  expect(timeAxis(0)).toEqual({ ticks: [0, 30000], end: 30000 })
})
test('turnTimeline', () => {
  const s = mk({
    firstUserAt: 1000,
    userMessages: 2,
    firstGreenPreviewAt: 30000,
    turns: [
      turn({ turn: 1, startedAt: 1500, durationMs: 60000 }),
      turn({ turn: 2, startedAt: 100000, durationMs: null }),
    ],
  })
  const t = turnTimeline(s)!
  expect(t.rows[0]!.kind).toBe('messages')
  expect(t.rows[1]).toMatchObject({
    label: 'نوبت ۱',
    start: 500,
    duration: 60000,
    open: false,
  })
  expect(t.rows[2]).toMatchObject({ start: 99000, duration: 0, open: true })
  expect(t).toMatchObject({
    userPoints: [0],
    firstGreen: 29000,
    approved: null,
    partialMessages: true,
    end: 120000,
  })
  const full = turnTimeline({ ...s, userMessageAts: [1000, 99000] })!
  expect(full.userPoints).toEqual([0, 98000])
  expect(full.partialMessages).toBe(false)
  expect(turnTimeline(mk({}))).toBeNull()
})
test('turnBars', () =>
  expect(
    turnBars(
      mk({
        turns: [
          turn({ turn: 1, steps: 5, inputTokens: 10, outputTokens: null }),
        ],
      }),
    ),
  ).toEqual([{ turn: 1, label: '۱', steps: 5, input: 10, output: null }]))

test('number and clock retain their distinct precision and rounding', () => {
  expect(number(1234.56789)).toBe('۱٬۲۳۴٫۵۶۸')
  expect(number(1234)).toBe('۱٬۲۳۴')
  expect(number(null)).toBe('—')
  expect(formatClock(4200)).toBe('۴٫۲ ث')
  expect(formatClock(59999)).toBe('۶۰ ث')
  expect(formatClock(60000)).toBe('۱:۰۰')
  expect(formatClock(125600)).toBe('۲:۰۶')
})

test('recurringErrors keeps five repeated errors in the existing tie order', () => {
  const errorsHit = ['F', 'D', 'A', 'C', 'B', 'E']
  expect(
    recurringErrors([mk({ errorsHit }), mk({ errorsHit })]).map((e) => e.text),
  ).toEqual(['A', 'B', 'C', 'D', 'E'])
})

test('detail uses the visible error list for both content and the empty state', () => {
  const render = (errorsHit: string[]) =>
    renderToStaticMarkup(
      createElement(MetricsDetail, { session: mk({ errorsHit }) }),
    )
  expect(render(['%o', ' %s '])).toContain('خطایی ثبت نشده است.')
  const withError = render(['%o', 'Example error'])
  expect(withError).toContain('Example error')
  expect(withError).not.toContain('خطایی ثبت نشده است.')
})
