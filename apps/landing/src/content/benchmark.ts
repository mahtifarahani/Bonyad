import { GITHUB_URL } from './copy'
import json from './benchmark.json'

export const BENCHMARK_SOURCE = `${GITHUB_URL}/tree/main/tooling/benchmark`

type StackId = 'bonyad' | 'react-admin' | 'refine' | 'shadcn'
type TaskId = 'customers' | 'orders' | 'persian'
/** `english` is every task but the Persian one, which is Bonyad's home ground. */
export type Scope = TaskId | 'english' | 'all'

export interface BenchmarkRow {
  stack: StackId
  model: string
  task: Scope
  runs: number
  firstPrompt: number
  finished: number
  firstScore: number
  score: number
  prompts: number
  seconds: number
  firstSeconds: number
  costUsd: number | null
  outputTokens: number
  lines: number
  /** Share of the blind votes that put this stack first; null without a vote. */
  bestLooking: number | null
  /** Mean number of elements a screen has that fail WCAG A or AA. */
  barriers: number | null
  /** Share of the panels whose list fits a phone with nothing to push sideways. */
  fitsPhone: number | null
}

/** `tooling/benchmark/SPEC-results.md` describes the file. */
interface BenchmarkData {
  /** Only in the made-up file the page is designed with. */
  sample?: boolean
  date: string
  maxPrompts: number
  models: { id: string; name: string }[]
  stacks: { id: StackId; name: string; versions: Record<string, string> }[]
  tasks: {
    id: TaskId
    prompt: string
    words: number
    checks: { id: string; label: string }[]
  }[]
  rows: BenchmarkRow[]
  looks?: {
    /** Whose first runs the pictures show. */
    model: string
    judges: string[]
    votes: number
    /** The files there are, as `<task>-<stack>-<view>`, in `public/benchmark`. */
    shots: string[]
  }
}

export const benchmark = json as unknown as BenchmarkData

export const METRICS = [
  'finished',
  'firstScore',
  'prompts',
  'seconds',
  'costUsd',
  'lines',
  'bestLooking',
  'barriers',
  'fitsPhone',
] as const
export type Metric = (typeof METRICS)[number]

const isShare = (metric: Metric) =>
  ['finished', 'firstScore', 'bestLooking', 'fitsPhone'].includes(metric)
export const higherIsBetter = isShare

/**
 * A row's value in the unit and precision the page shows (minutes, whole percents). Comparing these
 * means two stacks that read the same are level, never a hidden win.
 */
export function valueOf(
  row: BenchmarkRow | undefined,
  metric: Metric,
): number | null {
  if (!row?.runs) return null
  switch (metric) {
    case 'finished':
      return Math.round((row.finished / row.runs) * 100) / 100
    case 'firstScore':
      return Math.round(row.firstScore * 100) / 100
    case 'prompts':
      return Math.round(row.prompts * 10) / 10
    case 'seconds':
      return Math.round(row.seconds / 6) / 10
    case 'costUsd':
      return row.costUsd === null ? null : Math.round(row.costUsd * 100) / 100
    case 'lines':
      return Math.round(row.lines)
    case 'bestLooking':
    case 'fitsPhone': {
      const share = row[metric] ?? null
      return share === null ? null : Math.round(share * 100) / 100
    }
    case 'barriers':
      return row.barriers == null ? null : Math.round(row.barriers * 10) / 10
  }
}

export const rowOf = (stack: StackId, model: string, task: Scope) =>
  benchmark.rows.find(
    (row) => row.stack === stack && row.model === model && row.task === task,
  )

export interface Entry {
  stack: StackId
  row: BenchmarkRow | undefined
  value: number | null
  /** `best` alone, `tied` with others for it, or neither. */
  mark: 'best' | 'tied' | undefined
}

/** The stacks side by side on one metric, in the file's order, the best one marked. */
export function compare(metric: Metric, model: string, task: Scope): Entry[] {
  const entries = benchmark.stacks.map(({ id }) => {
    const row = rowOf(id, model, task)
    return { stack: id, row, value: valueOf(row, metric) }
  })
  const values = entries.flatMap(({ value }) => value ?? [])
  const best = higherIsBetter(metric)
    ? Math.max(...values)
    : Math.min(...values)
  const leaders = values.filter((value) => value === best).length
  // Nobody wins alone on the track, or when everyone is level.
  const decided = values.length > 1 && leaders < values.length
  return entries.map((entry) => ({
    ...entry,
    mark:
      decided && entry.value === best
        ? leaders === 1
          ? 'best'
          : 'tied'
        : undefined,
  }))
}

/** The end of the bars' scale, which always starts at zero. */
export function scaleOf(metric: Metric, entries: Entry[]): number {
  if (isShare(metric)) return 1
  if (metric === 'prompts') return benchmark.maxPrompts
  return Math.max(...entries.map(({ value }) => value ?? 0)) || 1
}

export interface Duel {
  metric: Metric
  model: string
  own: Entry
  rival: Entry
  outcome: 'ahead' | 'behind' | 'level'
  /** Percentage points for a share, else how much less or more than the rival (0.4 = 40%). */
  gap: number
}

/** Bonyad against the best of the others, or undefined when either has no value. */
export function duel(
  metric: Metric,
  model: string,
  task: Scope,
): Duel | undefined {
  const entries = compare(metric, model, task)
  const sign = higherIsBetter(metric) ? -1 : 1
  const own = entries.find(({ stack }) => stack === 'bonyad')
  const [rival] = entries
    .filter(({ stack, value }) => stack !== 'bonyad' && value !== null)
    .toSorted((a, b) => sign * (a.value! - b.value!))
  if (!own || own.value === null || !rival) return undefined
  const difference = sign * (rival.value! - own.value)
  // Less than nothing can't be said in percent.
  if (!isShare(metric) && difference !== 0 && rival.value === 0)
    return undefined
  return {
    metric,
    model,
    own,
    rival,
    outcome: difference > 0 ? 'ahead' : difference < 0 ? 'behind' : 'level',
    gap: isShare(metric)
      ? Math.round(Math.abs(difference) * 100)
      : difference === 0
        ? 0
        : Math.max(0.01, Math.abs(difference) / rival.value!),
  }
}

const TILES = [
  'bestLooking',
  'barriers',
  'fitsPhone',
  'finished',
  'firstScore',
  'prompts',
  'seconds',
  'costUsd',
] as const

/**
 * The headline numbers, over the English tasks and every model. A cost missing there (a model
 * without a price) comes from the first model that has one.
 */
export const headline = TILES.flatMap(
  (metric) =>
    ['all', ...benchmark.models.map(({ id }) => id)]
      .slice(0, metric === 'costUsd' ? undefined : 1)
      .map((model) => duel(metric, model, 'english'))
      .find((found) => found !== undefined) ?? [],
)

const margin = ({ metric, own, rival, gap }: Duel) =>
  isShare(metric) ? (own.value! - rival.value!) / (rival.value || 1) : gap

/** Bonyad's widest leads among the headline numbers. */
export const strongest = headline
  .filter(({ outcome }) => outcome === 'ahead')
  .toSorted((a, b) => margin(b) - margin(a))
  .slice(0, 2)

/** Whether Bonyad alone has the largest share of finished runs. */
export const finishesMost = (model: string) =>
  duel('finished', model, 'english')?.outcome === 'ahead'

/** Whether the judges put Bonyad first more often than any other stack. */
export const looksBest =
  duel('bestLooking', 'all', 'english')?.outcome === 'ahead'

export const freeModels = benchmark.models.filter(({ id }) =>
  benchmark.rows.every((row) => row.model !== id || row.costUsd === null),
)

export const totalRuns = benchmark.stacks.reduce(
  (sum, { id }) => sum + (rowOf(id, 'all', 'all')?.runs ?? 0),
  0,
)

export const LOOK_METRICS = ['bestLooking', 'barriers', 'fitsPhone'] as const
export const VIEWS = ['list', 'second', 'phone'] as const
export type View = (typeof VIEWS)[number]

/** The picture of one stack's panel, or undefined when that run had no such screen. */
export const shotOf = (task: TaskId, stack: StackId, view: View) => {
  const name = `${task}-${stack}-${view}`
  return benchmark.looks?.shots.includes(name)
    ? `/benchmark/${name}.webp`
    : undefined
}
