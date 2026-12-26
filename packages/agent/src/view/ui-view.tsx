'use client'

import * as React from 'react'

import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { localeDirection } from '@bonyad/ui/lib/locale'
import { LocaleProvider, useLocale } from '@bonyad/ui/locale'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import {
  IconAlertTriangle,
  IconArrowDownRight,
  IconArrowUpRight,
  IconCircleCheck,
  IconInfoCircle,
  IconMinus,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import type { Range } from '../range'
import type { ListColumn, ListData, MetricData, Source, Unit } from '../sources'
import type { Tone, UiBlock, UiTool, UiViewState } from '../ui-tool'
import { useFormatUnit } from './use-format-unit'

// Charts are most of the weight, and most answers have none.
const MetricChart = React.lazy(() => import('./metric-chart'))

/** A table's lines reach the card's edges, and its text starts under the card's title. */
const EDGE_TO_EDGE =
  'px-0 [&_:is(th,td):first-child]:ps-4 [&_:is(th,td):last-child]:pe-4'

export type UiViewProps = {
  tool: UiTool
  view: UiViewState
  className?: string
}

/**
 * Draws what the model asked for, each block with its own loading, empty, error and no-access state.
 * It brings its own language and direction, so it works in any chat.
 *
 * In an app without Bonyad's styles, import `@bonyad/agent/styles.css` once: it touches nothing
 * outside the view. Colours and the font are the variables of `.bonyad-view`. It is dark when the
 * page has the class `dark`, or with `className="dark"` in a dark chat on a light page.
 *
 * @example
 * <UiView tool={showUi} view={message.view} />
 */
export function UiView({ tool, view, className }: UiViewProps) {
  const { locale, currency, strings, actions, sources } = tool.options
  const buttons = view.actions.flatMap((name) => {
    const action = actions[name]
    return action && (action.allowed?.() ?? true) ? [{ name, ...action }] : []
  })
  // A record or a plain list is the same in any period: naming one would say something false.
  const range = view.blocks.some(({ source }) => {
    const shown = source ? sources[source] : undefined
    return shown?.type === 'metric' || (shown?.type === 'list' && shown.ofRange)
  })
    ? view.range
    : undefined
  return (
    <LocaleProvider locale={locale} currency={currency}>
      <section
        data-slot="ui-view"
        lang={locale}
        dir={localeDirection(locale)}
        aria-label={view.title}
        className={cn('bonyad-view', className)}
      >
        <div className="@container flex flex-col gap-3 text-start text-sm text-foreground">
          {(view.title || range) && (
            <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              {view.title && (
                // Not a heading: the page around it decides the levels. The region has the name.
                <p className="text-base font-semibold">{view.title}</p>
              )}
              {range && <Period range={range} label={strings[range.name]} />}
            </header>
          )}
          <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
            {view.blocks.map((block, index) => (
              // The list never reorders: a view keeps its blocks and only fills them.
              <div
                key={index}
                className={cn(
                  'min-w-0',
                  !isHalf(view.blocks, index) && '@sm:col-span-2',
                )}
              >
                <BlockBoundary
                  fallback={<Message>{strings["Couldn't load this"]}</Message>}
                >
                  <Block tool={tool} block={block} range={view.range} />
                </BlockBoundary>
              </div>
            ))}
          </div>
          {buttons.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {buttons.map(({ name, label, run }) => (
                <Button key={name} size="sm" variant="outline" onClick={run}>
                  {label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </section>
    </LocaleProvider>
  )
}

/** Two stats next to each other share a line. The odd one out takes a whole one. */
function isHalf(blocks: UiBlock[], index: number) {
  if (blocks[index]!.kind !== 'stat') return false
  let first = index
  while (blocks[first - 1]?.kind === 'stat') first--
  let last = index
  while (blocks[last + 1]?.kind === 'stat') last++
  const isLastOfOdd = index === last && (last - first + 1) % 2 === 1
  return !isLastOfOdd
}

function Period({ range, label }: { range: Range; label: string }) {
  const { formatDate } = useLocale()
  const day = (value: string) =>
    formatDate(value, { day: 'numeric', month: 'long' })
  return (
    <p className="text-xs text-muted-foreground">
      {label} · {day(range.from)}
      {range.to !== range.from && ` – ${day(range.to)}`}
    </p>
  )
}

type BlockProps = { tool: UiTool; block: UiBlock; range?: Range }

function Block({ tool, block, range }: BlockProps) {
  if (!block.source) return <TextBlock block={block} />
  const source = tool.options.sources[block.source]
  if (!source) return null
  return <DataBlock tool={tool} block={block} range={range} source={source} />
}

function DataBlock({
  tool,
  block,
  range,
  source,
}: BlockProps & { source: Source }) {
  const { strings } = tool.options
  const title = block.title ?? source.title
  const { open } = source
  const seeAll = open && range && block.status === 'ready' && (
    <Button
      size="xs"
      variant="ghost"
      className="-my-1 -me-2.5"
      onClick={() =>
        open({
          range,
          by: block.by,
          compare: block.compare ?? false,
          id: block.id,
        })
      }
    >
      {strings['See all']}
    </Button>
  )

  // An app's own card draws its own frame.
  if (source.type === 'card' && block.status === 'ready')
    return (
      <div className="flex flex-col items-start gap-1 *:first:w-full">
        <div>{source.render(block.data)}</div>
        {seeAll}
      </div>
    )

  return (
    <Card size="sm" className="h-full gap-2">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardDescription className="text-xs">{title}</CardDescription>
          {seeAll}
        </div>
      </CardHeader>
      <CardContent
        className={cn(
          block.kind === 'list' && block.status === 'ready' && EDGE_TO_EDGE,
        )}
      >
        <DataBody tool={tool} block={block} source={source} title={title} />
      </CardContent>
    </Card>
  )
}

function DataBody({
  tool,
  block,
  source,
  title,
}: BlockProps & { source: Source; title: string }) {
  const { strings } = tool.options
  switch (block.status) {
    case 'loading':
      return <Loading kind={block.kind} label={strings.Loading} />
    case 'empty':
      return <Message>{strings['Nothing to show']}</Message>
    case 'error':
      return <Message>{strings["Couldn't load this"]}</Message>
    case 'denied':
      return <Message>{strings['You have no access to this']}</Message>
  }
  if (source.type === 'list')
    return <List data={block.data as ListData} columns={source.columns} />
  if (source.type !== 'metric') return null

  const data = block.data as MetricData
  if (block.kind === 'chart')
    return (
      <React.Suspense
        fallback={<Loading kind="chart" label={strings.Loading} />}
      >
        <MetricChart
          points={data.points ?? []}
          unit={source.unit}
          title={title}
        />
      </React.Suspense>
    )
  return (
    <Stat
      data={data}
      unit={source.unit}
      better={source.better}
      compared={strings['vs. the period before']}
    />
  )
}

function Loading({ kind, label }: { kind: UiBlock['kind']; label: string }) {
  return (
    <output aria-label={label} className="flex flex-col gap-2">
      {kind === 'chart' ? (
        <Skeleton className="h-44 w-full" />
      ) : kind === 'stat' ? (
        <Skeleton className="h-8 w-28" />
      ) : (
        [0, 1, 2].map((row) => <Skeleton key={row} className="h-6 w-full" />)
      )}
    </output>
  )
}

function Message({ children }: { children: React.ReactNode }) {
  return <p className="py-1 text-muted-foreground">{children}</p>
}

function Stat({
  data: { value, previous },
  unit,
  better,
  compared,
}: {
  data: MetricData
  unit?: Unit
  better?: 'up' | 'down'
  compared: string
}) {
  const formatUnit = useFormatUnit()
  const { formatNumber } = useLocale()
  const change = previous ? (value - previous) / Math.abs(previous) : undefined
  const Arrow = !change
    ? IconMinus
    : change > 0
      ? IconArrowUpRight
      : IconArrowDownRight
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xl font-bold tabular-nums">
        {formatUnit(value, unit)}
      </p>
      {change !== undefined && (
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Badge
            variant="secondary"
            color={
              !better || !change
                ? 'secondary'
                : change > 0 === (better === 'up')
                  ? 'success'
                  : 'destructive'
            }
          >
            <Arrow aria-hidden />
            <span dir="ltr">
              {formatNumber(change, {
                style: 'percent',
                maximumFractionDigits: 1,
                signDisplay: 'exceptZero',
              })}
            </span>
          </Badge>
          {compared}
        </p>
      )}
    </div>
  )
}

function List({
  data: { rows },
  columns,
}: {
  data: ListData
  columns: readonly ListColumn[]
}) {
  const formatUnit = useFormatUnit()
  const { formatDate, formatDigits } = useLocale()
  const cell = (value: unknown, { format }: ListColumn) => {
    if (value === null || value === undefined || value === '') return '—'
    if (format === 'date') return formatDate(value as string)
    if (typeof value === 'number') return formatUnit(value, format)
    return formatDigits(String(value))
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.key}>{column.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={index}>
            {columns.map((column) => (
              <TableCell key={column.key} className="tabular-nums">
                {cell(row[column.key], column)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const TONE_ICONS: Record<Tone, typeof IconInfoCircle> = {
  info: IconInfoCircle,
  success: IconCircleCheck,
  warning: IconAlertTriangle,
}

/** The model's own words. Always drawn as text, never as markup. */
function TextBlock({ block }: { block: UiBlock }) {
  const { formatNumber } = useLocale()
  const { kind, title, lines = [], tone = 'info' } = block

  if (kind === 'note') {
    const Icon = TONE_ICONS[tone]
    return (
      <Alert role="note" color={tone}>
        <Icon aria-hidden />
        {title && <AlertTitle>{title}</AlertTitle>}
        <AlertDescription className={cn(!title && 'col-start-2')}>
          {lines.map((parts, index) => (
            <p key={index} className="mb-0!">
              {parts.join(' | ')}
            </p>
          ))}
        </AlertDescription>
      </Alert>
    )
  }

  const [headings = [], ...rows] = lines
  return (
    <Card size="sm" className="h-full">
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={cn(kind === 'table' && EDGE_TO_EDGE)}>
        {kind === 'steps' && (
          <ol className="flex flex-col gap-3">
            {lines.map(([step, ...detail], index) => (
              <li key={index} className="flex gap-3">
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                >
                  {formatNumber(index + 1)}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                  <span className="font-medium">{step}</span>
                  {detail.length > 0 && (
                    <span className="text-muted-foreground">
                      {detail.join(' | ')}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
        {kind === 'facts' && (
          <dl className="flex flex-col divide-y divide-border">
            {lines.map(([label, ...value], index) => (
              <div
                key={index}
                className="flex items-baseline justify-between gap-4 py-2 first:pt-0 last:pb-0"
              >
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-end font-medium">{value.join(' | ')}</dd>
              </div>
            ))}
          </dl>
        )}
        {kind === 'table' && (
          <Table>
            <TableHeader>
              <TableRow>
                {headings.map((heading, index) => (
                  <TableHead key={index}>{heading}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={index}>
                  {headings.map((_, column) => (
                    <TableCell key={column} className="whitespace-normal">
                      {row[column] || '—'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

/** One broken card must not take the chat down with it. */
class BlockBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
