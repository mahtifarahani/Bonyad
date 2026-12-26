import { Fragment, type ReactNode } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { useLocale } from '@bonyad/ui/locale'
import { IconTrophy } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import {
  benchmark,
  higherIsBetter,
  scaleOf,
  type Duel,
  type Entry,
  type Metric,
} from '../content/benchmark'
import { useI18n } from '../i18n/context'

/** A copy text with its `{name}` marks replaced, each value keeping its own reading direction. */
export function Fill({
  text,
  values,
}: {
  text: string
  values: Record<string, ReactNode>
}) {
  return text
    .split(/\{(\w+)\}/)
    .map((part, index) =>
      index % 2 ? (
        <bdi key={index}>{values[part]}</bdi>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    )
}

/** Product names as a sentence lists them: `A, B, and C`. */
export function NameList({ names }: { names: string[] }) {
  const { locale } = useLocale()
  return new Intl.ListFormat(locale).formatToParts(names).map((part, index) =>
    part.type === 'element' ? (
      <bdi key={index} className="whitespace-nowrap">
        {part.value}
      </bdi>
    ) : (
      <Fragment key={index}>{part.value}</Fragment>
    ),
  )
}

export function useBenchmarkFormat() {
  const { copy } = useI18n()
  const { locale, formatNumber } = useLocale()
  const t = copy.benchmark

  const formatMetric = (metric: Metric, value: number) => {
    switch (metric) {
      case 'finished':
      case 'firstScore':
      case 'bestLooking':
      case 'fitsPhone':
        return formatNumber(value, { style: 'percent' })
      case 'seconds':
        return formatNumber(value, {
          style: 'unit',
          unit: 'minute',
          // Arabic shortens the minute to a single letter.
          unitDisplay: locale.startsWith('ar') ? 'long' : 'short',
          maximumFractionDigits: 1,
        })
      case 'costUsd':
        return formatNumber(value, {
          style: 'currency',
          currency: 'USD',
          currencyDisplay: 'narrowSymbol',
        })
      default:
        return formatNumber(value, { maximumFractionDigits: 1 })
    }
  }

  return {
    formatMetric,
    formatEntry: (metric: Metric, { row, value }: Entry) =>
      value !== null
        ? formatMetric(metric, value)
        : row?.runs
          ? metric === 'costUsd'
            ? t.noPrice
            : '–'
          : t.noRuns,
    stackName: (id: Entry['stack']) =>
      id === 'bonyad'
        ? copy.brand
        : benchmark.stacks.find((stack) => stack.id === id)!.name,
  }
}

/** Bonyad against the best other stack, in words. */
export function Versus({ duel }: { duel: Duel }) {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { stackName } = useBenchmarkFormat()
  const { versus } = copy.benchmark
  const { metric, outcome, gap, rival, own } = duel
  const share = higherIsBetter(metric)
  const text =
    outcome === 'level'
      ? versus.level
      : share
        ? outcome === 'ahead'
          ? versus.pointsAhead
          : versus.pointsBehind
        : own.value! < rival.value!
          ? versus.less
          : versus.more
  return (
    <Fill
      text={text}
      values={{
        gap: share
          ? formatNumber(gap)
          : formatNumber(gap, { style: 'percent', maximumFractionDigits: 0 }),
        rival: (
          <span className="whitespace-nowrap">{stackName(rival.stack)}</span>
        ),
      }}
    />
  )
}

/**
 * One bar per stack, from zero on one scale. The names and values are text, so the bars themselves
 * are hidden from screen readers.
 */
export function StackBars({
  metric,
  entries,
  label,
  large = false,
}: {
  metric: Metric
  entries: Entry[]
  label: string
  large?: boolean
}) {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { formatEntry, stackName } = useBenchmarkFormat()
  const t = copy.benchmark
  const scale = scaleOf(metric, entries)

  return (
    <ul aria-label={label} className={large ? 'space-y-6' : 'space-y-3.5'}>
      {entries.map((entry) => {
        const { stack, row, value, mark } = entry
        const own = stack === 'bonyad'
        return (
          <li key={stack}>
            <div
              className={cn(
                'flex min-h-6 items-center gap-2',
                large ? 'text-base' : 'text-sm',
              )}
            >
              <bdi
                className={cn(
                  'min-w-0',
                  own ? 'font-semibold' : 'text-muted-foreground',
                )}
              >
                {stackName(stack)}
              </bdi>
              {mark && (
                <Badge variant="outline" className="shrink-0">
                  <IconTrophy data-icon="inline-start" aria-hidden />
                  {mark === 'tied' ? t.tied : t.metrics[metric].best}
                </Badge>
              )}
              <span
                className={cn(
                  'ms-auto shrink-0 text-end tabular-nums',
                  value === null
                    ? 'text-muted-foreground'
                    : own
                      ? 'font-semibold'
                      : 'font-medium',
                )}
              >
                {formatEntry(metric, entry)}
              </span>
            </div>
            <div
              aria-hidden
              className={cn(
                'mt-1.5 overflow-hidden rounded-sm bg-muted',
                large ? 'h-4' : 'h-2',
              )}
            >
              <div
                className={cn(
                  'h-full rounded-e-sm motion-safe:transition-[width] motion-safe:duration-500',
                  own ? 'bg-primary' : 'bg-muted-foreground/60',
                )}
                style={{ width: `${((value ?? 0) / scale) * 100}%` }}
              />
            </div>
            {large && metric === 'finished' && row && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                <Fill
                  text={t.ofRuns}
                  values={{
                    finished: formatNumber(row.finished),
                    runs: formatNumber(row.runs),
                  }}
                />
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}
