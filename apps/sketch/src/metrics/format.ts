import type { SessionMetrics, TurnMetrics } from '../../shared/protocol.ts'
import type { ToolKind } from '@/chat/tool-meta'

import { toolMeta } from '@/chat/tool-meta'
import { formatNumber, formatDuration } from '@/lib/intl'
import { INTL_LOCALE, IS_FA, tx } from '@/lib/i18n'

const fa = (n: number) => formatNumber(n, 1)
export function formatClock(ms: number | null): string {
  if (ms === null || ms < 60000) return formatDuration(ms)
  const whole = Math.round(ms / 1000)
  const pad = new Intl.NumberFormat(INTL_LOCALE, { minimumIntegerDigits: 2 })
  return `${fa(Math.floor(whole / 60))}:${pad.format(whole % 60)}`
}
export function formatCost(cost: number | null): string {
  return cost === null ? '—' : `$${Number(cost.toPrecision(12))}`
}
export function totals(m: SessionMetrics) {
  const sum = (values: (number | null)[]) =>
    values.every((v) => v === null)
      ? null
      : values.reduce<number>((a, v) => a + (v ?? 0), 0)
  return {
    inputTokens: sum(m.turns.map((t) => t.inputTokens)),
    outputTokens: sum(m.turns.map((t) => t.outputTokens)),
    cost: sum(m.turns.map((t) => t.cost)),
  }
}
export type SortKey =
  | 'createdAt'
  | 'model'
  | 'turns'
  | 'timeToFirstPreviewMs'
  | 'cost'
  | 'userMessages'
export function sortSessions(
  list: SessionMetrics[],
  key: SortKey,
  dir: 'asc' | 'desc',
): SessionMetrics[] {
  const value = (m: SessionMetrics): string | number | null =>
    key === 'turns' ? m.turns.length : key === 'cost' ? totals(m).cost : m[key]
  return [...list].sort((a, b) => {
    const x = value(a),
      y = value(b)
    if (x === null) return y === null ? 0 : 1
    if (y === null) return -1
    return (
      (typeof x === 'string' && typeof y === 'string'
        ? x.localeCompare(y)
        : x < y
          ? -1
          : x > y
            ? 1
            : 0) * (dir === 'asc' ? 1 : -1)
    )
  })
}
export const number = (n: number | null) =>
  n === null ? '—' : formatNumber(n, 3)
export const date = (n: number | null) =>
  n === null
    ? '—'
    : `${new Intl.DateTimeFormat(INTL_LOCALE, { dateStyle: 'short' }).format(n)}${tx('، ', ', ')}${new Intl.DateTimeFormat(INTL_LOCALE, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(n)}`

export const percent = (r: number | null) =>
  r === null
    ? '—'
    : new Intl.NumberFormat(INTL_LOCALE, {
        style: 'percent',
        maximumFractionDigits: 0,
      }).format(r)
export const compact = (n: number | null) =>
  n === null
    ? '—'
    : new Intl.NumberFormat(INTL_LOCALE, {
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(n)
export const shortDate = (ms: number) =>
  new Intl.DateTimeFormat(INTL_LOCALE, {
    day: 'numeric',
    month: IS_FA ? 'long' : 'short',
  }).format(ms)
export const formatCostLocal = (c: number | null) =>
  IS_FA
    ? formatCost(c).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]!)
    : formatCost(c)

export function median(values: (number | null | undefined)[]): number | null {
  const sorted = values
    .filter((v): v is number => v != null)
    .sort((a, b) => a - b)
  if (!sorted.length) return null
  const mid = sorted.length >> 1
  return sorted.length % 2
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2
}

export const errorKindLabel = (e: string) =>
  e.startsWith('design:')
    ? tx('بررسی طراحی', 'Design check')
    : /\[plugin:vite|failed to resolve import|failed to fetch dynamically imported/i.test(
          e,
        )
      ? tx('خطای ساخت پیش‌نمایش', 'Preview build error')
      : tx('خطای اجرای پیش‌نمایش', 'Preview runtime error')
export const visibleErrors = (errors: string[]) =>
  errors.filter((e) => !/^%[osdifcO]$/.test(e.trim()))

type RecurringError = { text: string; kind: string; sessions: number }
export function recurringErrors(list: SessionMetrics[]): RecurringError[] {
  const counts = new Map<string, number>()
  for (const s of list)
    for (const e of new Set(visibleErrors(s.errorsHit)))
      counts.set(e, (counts.get(e) ?? 0) + 1)
  return [...counts]
    .filter(([, n]) => n >= 2)
    .map(([text, sessions]) => ({ text, kind: errorKindLabel(text), sessions }))
    .sort((a, b) => b.sessions - a.sessions || a.text.localeCompare(b.text))
    .slice(0, 5)
}

const LEGACY_TOOLS: Record<string, string> = {
  read_file: 'Read',
  write_file: 'Write',
  edit_files: 'Edit',
  list_files: 'Glob',
}
export const toolKind = (name: string): ToolKind =>
  toolMeta(LEGACY_TOOLS[name] ?? name).kind

const KIND_LABELS: Record<ToolKind, string> = {
  read: tx('خواندن فایل', 'Read file'),
  edit: tx('نوشتن و ویرایش', 'Write and edit'),
  search: tx('جستجو', 'Search'),
  shot: tx('عکس از پیش‌نمایش', 'Preview screenshot'),
  check: tx('بررسی پیش‌نمایش', 'Preview check'),
  ask: tx('پرسش', 'Question'),
  api: tx('مستندات سرویس', 'API docs'),
  attachment: tx('خواندن پیوست', 'Read attachment'),
  delete: tx('حذف فایل', 'Delete file'),
  other: tx('سایر', 'Other'),
}

type ToolShare = { kind: ToolKind; label: string; count: number; share: number }
function addToolKinds(counts: Map<ToolKind, number>, turn: TurnMetrics) {
  for (const [name, n] of Object.entries(turn.toolCalls)) {
    const kind = toolKind(name)
    counts.set(kind, (counts.get(kind) ?? 0) + n)
  }
}
export function toolMix(turns: TurnMetrics[]): ToolShare[] {
  const counts = new Map<ToolKind, number>()
  for (const t of turns) addToolKinds(counts, t)
  const total = [...counts.values()].reduce((a, n) => a + n, 0)
  return (Object.keys(KIND_LABELS) as ToolKind[])
    .filter((kind) => counts.get(kind))
    .map((kind) => ({
      kind,
      label: KIND_LABELS[kind],
      count: counts.get(kind)!,
      share: counts.get(kind)! / total,
    }))
    .sort((a, b) => b.count - a.count)
}

type ToolGrid = {
  kinds: { kind: ToolKind; label: string }[]
  rows: { turn: number; counts: number[] }[]
  max: number
}
export function toolGrid(turns: TurnMetrics[]): ToolGrid {
  const kinds = toolMix(turns).map(({ kind, label }) => ({ kind, label }))
  const rows = turns.map((t) => {
    const by = new Map<ToolKind, number>()
    addToolKinds(by, t)
    return { turn: t.turn, counts: kinds.map((k) => by.get(k.kind) ?? 0) }
  })
  return { kinds, rows, max: Math.max(0, ...rows.flatMap((r) => r.counts)) }
}

type OverviewKpis = {
  sessions: number
  started: number
  approved: number
  approvalRate: number | null
  ttfpMedianMs: number | null
  ttfpCount: number
  messagesMedian: number | null
  inputTokens: number | null
  outputTokens: number | null
  cost: number | null
  costCount: number
}
export function overviewKpis(list: SessionMetrics[]): OverviewKpis {
  const started = list.filter((s) => s.userMessages > 0)
  const approvedList = started.filter((s) => s.approvedAt !== null)
  const all = list.map(totals)
  const sum = (key: 'inputTokens' | 'outputTokens' | 'cost') => {
    const values = all.map((t) => t[key]).filter((v): v is number => v !== null)
    return values.length ? values.reduce((a, v) => a + v, 0) : null
  }
  const ttfp = list
    .map((s) => s.timeToFirstPreviewMs)
    .filter((v): v is number => v !== null)
  return {
    sessions: list.length,
    started: started.length,
    approved: approvedList.length,
    approvalRate: started.length ? approvedList.length / started.length : null,
    ttfpMedianMs: median(ttfp),
    ttfpCount: ttfp.length,
    messagesMedian: median(approvedList.map((s) => s.userMessagesUntilApprove)),
    inputTokens: sum('inputTokens'),
    outputTokens: sum('outputTokens'),
    cost: sum('cost'),
    costCount: all.filter((t) => t.cost !== null).length,
  }
}

export type TtfpPoint = {
  id: string
  at: number
  ms: number
  approved: boolean
  userMessages: number
}
export function ttfpSeries(list: SessionMetrics[]): {
  points: TtfpPoint[]
  missing: number
  domain: [number, number]
} {
  const points = list
    .filter((s) => s.timeToFirstPreviewMs !== null)
    .map((s) => ({
      id: s.sessionId,
      at: s.createdAt,
      ms: s.timeToFirstPreviewMs!,
      approved: s.approvedAt !== null,
      userMessages: s.userMessages,
    }))
    .sort((a, b) => a.at - b.at)
  const missing = list.filter(
    (s) => s.userMessages > 0 && s.timeToFirstPreviewMs === null,
  ).length
  if (!points.length) return { points, missing, domain: [0, 0] }
  const min = points[0]!.at
  const max = points.at(-1)!.at
  const pad = Math.max((max - min) * 0.04, 6 * 3600_000)
  return { points, missing, domain: [min - pad, max + pad] }
}

export type TokenBar = {
  id: string
  at: number
  input: number | null
  output: number | null
}
export const TOKEN_SESSION_LIMIT = 30
export function tokensPerSession(list: SessionMetrics[]): TokenBar[] {
  return [...list]
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((s) => {
      const t = totals(s)
      return {
        id: s.sessionId,
        at: s.createdAt,
        input: t.inputTokens,
        output: t.outputTokens,
      }
    })
    .filter((b) => b.input !== null || b.output !== null)
    .slice(-TOKEN_SESSION_LIMIT)
}

export type TimelineRow =
  | { kind: 'messages'; label: string; start: 0; duration: 0 }
  | {
      kind: 'turn'
      label: string
      turn: number
      start: number
      duration: number
      open: boolean
      steps: number | null
      stopReason: string | null
    }
type Timeline = {
  rows: TimelineRow[]
  userPoints: number[]
  firstGreen: number | null
  approved: number | null
  ticks: number[]
  end: number
  rawEnd: number
  partialMessages: boolean
}
export function timeAxis(endMs: number): { ticks: number[]; end: number } {
  const steps = [30e3, 60e3, 120e3, 300e3, 600e3, 900e3, 1800e3, 3600e3]
  const step = steps.find((s) => Math.ceil(endMs / s) <= 5) ?? steps.at(-1)!
  const end = Math.max(step, Math.ceil(endMs / step) * step)
  return {
    ticks: Array.from({ length: end / step + 1 }, (_, i) => i * step),
    end,
  }
}
export function turnTimeline(s: SessionMetrics): Timeline | null {
  if (!s.turns.length) return null
  const t0 = s.firstUserAt ?? s.turns[0]!.startedAt
  const rel = (x: number) => Math.max(0, x - t0)
  const rows: TimelineRow[] = [
    {
      kind: 'messages',
      label: tx('پیام‌ها', 'Messages'),
      start: 0,
      duration: 0,
    },
    ...s.turns.map((turn) => ({
      kind: 'turn' as const,
      label: tx(`نوبت ${number(turn.turn)}`, `Turn ${number(turn.turn)}`),
      turn: turn.turn,
      start: rel(turn.startedAt),
      duration: turn.durationMs ?? 0,
      open: turn.durationMs === null,
      steps: turn.steps,
      stopReason: turn.stopReason,
    })),
  ]
  const userPoints = (
    s.userMessageAts ?? (s.firstUserAt === null ? [] : [s.firstUserAt])
  ).map(rel)
  const firstGreen =
    s.firstGreenPreviewAt === null ? null : rel(s.firstGreenPreviewAt)
  const approved = s.approvedAt === null ? null : rel(s.approvedAt)
  const rawEnd = Math.max(
    ...rows.map((r) => r.start + r.duration),
    ...userPoints,
    firstGreen ?? 0,
    approved ?? 0,
  )
  return {
    rows,
    userPoints,
    firstGreen,
    approved,
    ...timeAxis(rawEnd),
    rawEnd,
    partialMessages: s.userMessageAts === undefined && s.userMessages > 1,
  }
}

export type TurnBar = {
  turn: number
  label: string
  steps: number | null
  input: number | null
  output: number | null
}
export const turnBars = (s: SessionMetrics): TurnBar[] =>
  s.turns.map((t) => ({
    turn: t.turn,
    label: number(t.turn),
    steps: t.steps,
    input: t.inputTokens,
    output: t.outputTokens,
  }))
