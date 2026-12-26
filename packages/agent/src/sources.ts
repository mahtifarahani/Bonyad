import type { ReactNode } from 'react'

import type { Range } from './range'

/** What a source is asked for. */
export type LoadContext = {
  /** The period, as days. The same one for every block of a view. */
  range: Range
  /** What to split a metric by: one of its `by`. */
  by?: string
  /** Whether to return `previous`, the same figure for the period before. */
  compare: boolean
  /** The record a card is about: a code the person gave. Model output, so check it. */
  id?: string
  signal: AbortSignal
}

type Common = {
  /** The heading people see. */
  title: string
  /** One line for the model: what it is and when to show it. */
  about: string
  /**
   * Whether this person may see it. Asked when the tool is described and again when it runs. It only
   * hides: your API authorizes the request.
   */
  allowed?: () => boolean
  /** Opens the full page: a "See all" button in the block. */
  open?: (context: Omit<LoadContext, 'signal'>) => void
}

export type Unit = 'number' | 'money' | 'percent'

export type MetricData = {
  /** A percent is a fraction: 0.23 is 23%. */
  value: number
  /** The period before, when `compare` is on. */
  previous?: number
  /** When `by` is set. `x` is an ISO date (`yyyy-MM-dd`) or a name. */
  points?: { x: string; y: number }[]
}

export type MetricSource = Common & {
  type: 'metric'
  unit?: Unit
  /** Which way is good news, for the colour of the change. Without it the change has no colour. */
  better?: 'up' | 'down'
  /** What a chart can split it by, for example `['day', 'status']`. Without it there is no chart. */
  by?: readonly string[]
  /** Lets the model read the figure, so it can talk about it. Off: it only knows it was shown. */
  tell?: boolean
  load: (context: LoadContext) => Promise<MetricData>
}

export type ListColumn = {
  key: string
  label: string
  format?: Unit | 'date'
}

export type ListData = {
  rows: Record<string, unknown>[]
  /** How many there are in all, when `rows` is only the first few. */
  total?: number
}

export type ListSource = Common & {
  type: 'list'
  columns: readonly ListColumn[]
  /** Lets the model read how many there are. It never reads the rows. */
  tell?: boolean
  /** The rows are of the period asked for, so the view names it. Off: the list is the same in any. */
  ofRange?: boolean
  load: (context: LoadContext) => Promise<ListData>
}

export type CardSource<Data = unknown> = Common & {
  type: 'card'
  /** What `id` is, for the model: "the order number". Without it the card takes no id. */
  id?: string
  /** `null` when there is no such record. */
  load: (context: LoadContext) => Promise<Data | null>
  render: (data: Data) => ReactNode
  /** What the model may read of the record. Without it, only that it was shown. */
  tell?: (data: Data) => string
}

// oxlint-disable-next-line typescript/no-explicit-any -- each card has its own data
export type Source = MetricSource | ListSource | CardSource<any>

/** Something the person can do next. The model may offer it, only the person presses it. */
export type UiAction = {
  label: string
  /** One line for the model: when to offer it. */
  about: string
  allowed?: () => boolean
  run: () => void
}

/**
 * A figure: a stat with its change, or a chart of it.
 *
 * @example
 * metric({
 *   title: 'درآمد',
 *   about: 'money from paid orders',
 *   unit: 'money',
 *   better: 'up',
 *   by: ['day', 'status'],
 *   tell: true,
 *   load: ({ range, by, compare, signal }) =>
 *     api.revenue({ from: range.from, to: range.to, by, compare }, { signal }),
 * })
 */
export function metric(source: Omit<MetricSource, 'type'>): MetricSource {
  return { type: 'metric', ...source }
}

/**
 * The first rows of a table.
 *
 * @example
 * list({
 *   title: 'سفارش‌های در انتظار پرداخت',
 *   about: 'orders waiting for payment',
 *   columns: [
 *     { key: 'code', label: 'شماره' },
 *     { key: 'total', label: 'مبلغ', format: 'money' },
 *   ],
 *   load: ({ signal }) => api.orders({ status: 'pending', limit: 5 }, { signal }),
 *   open: () => navigate({ to: '/orders', search: { status: ['pending'] } }),
 * })
 */
export function list(source: Omit<ListSource, 'type'>): ListSource {
  return { type: 'list', ...source }
}

/**
 * Your own component for one record, or for anything else: the model only says when to show it.
 *
 * @example
 * card({
 *   title: 'وضعیت سفارش',
 *   about: 'where one order is now',
 *   id: 'the order number, as the person wrote it',
 *   load: ({ id, signal }) => api.order(id, { signal }),
 *   render: (order) => <OrderCard order={order} />,
 *   tell: (order) => `status: ${order.status}`,
 * })
 */
export function card<Data>(
  source: Omit<CardSource<Data>, 'type'>,
): CardSource<Data> {
  return { type: 'card', ...source }
}
