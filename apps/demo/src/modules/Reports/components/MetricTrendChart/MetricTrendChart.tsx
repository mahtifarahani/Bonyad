import { useMemo } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  Chart,
  type ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from '@bonyad/ui/chart'
import { areaY, barY, defineChart, lineY } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useReportsCopy } from '../../messages'
import type { ReportMetric } from '../../schemas'
import type { ReportSeriesPoint } from '../../types'

interface MetricTrendChartProps {
  data: ReportSeriesPoint[]
  metric: ReportMetric
  periodLabel: string
}

const METRIC_COLOR: Record<ReportMetric, string> = {
  revenue: 'var(--chart-1)',
  orders: 'var(--chart-2)',
  avgOrder: 'var(--chart-3)',
  cancelled: 'var(--chart-5)',
}

/** Draws the selected report metric over time (line/area for monetary metrics, bars for counts/rates). */
export function MetricTrendChart({
  data,
  metric,
  periodLabel,
}: MetricTrendChartProps) {
  const { locale, dir } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useReportsCopy(locale)
  const metricLabel = copy.metrics[metric]
  const color = METRIC_COLOR[metric]

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      active: {
        label: metricLabel,
        color,
      },
    }),
    [metricLabel, color],
  )

  const rows = useMemo(
    () =>
      data.map((point) => ({
        key: point.key,
        label: point.label,
        value:
          metric === 'revenue'
            ? point.revenue
            : metric === 'orders'
              ? point.orders
              : metric === 'avgOrder'
                ? point.avgOrder
                : point.cancelledRate,
        orders: point.orders,
        cancelledCount: point.cancelledCount,
        partial: point.partial,
      })),
    [data, metric],
  )

  const isLine = metric === 'revenue' || metric === 'avgOrder'

  const definition = useMemo(() => {
    const labelForKey = (value: unknown) =>
      rows.find((row) => row.key === value)?.label ?? String(value)

    const formatTick = (value: unknown) => {
      const n = Number(value)
      if (metric === 'revenue' || metric === 'avgOrder') {
        const millions = n / 1_000_000
        return `${t.formatNumber(millions, { maximumFractionDigits: 1 })}${copy.millionSuffix}`
      }
      if (metric === 'cancelled') {
        return t.formatNumber(n / 100, {
          style: 'percent',
          maximumFractionDigits: 0,
        })
      }
      return t.formatNumber(n, { maximumFractionDigits: 0 })
    }

    return defineChart({
      marks: isLine
        ? [
            areaY(rows, {
              x: 'key',
              y: 'value',
              fill: 'var(--color-active)',
              fillOpacity: 0.18,
            }),
            lineY(rows, {
              x: 'key',
              y: 'value',
              stroke: 'var(--color-active)',
              strokeWidth: 2,
              points: true,
            }),
          ]
        : [
            barY(rows, {
              x: 'key',
              y: 'value',
              fill: 'var(--color-active)',
              radius: { end: 4 },
            }),
          ],
      scales: {
        x: {
          scale: () =>
            isLine
              ? scalePoint<string>().padding(0.2)
              : scaleBand<string>().padding(0.32),
          axis: {
            line: false,
            ticks: { size: 0, format: labelForKey },
          },
        },
        y: {
          scale: scaleLinear,
          nice: true,
          grid: true,
          axis: {
            line: false,
            ticks: { size: 0, format: formatTick },
          },
        },
      },
      focus: 'nearest-x',
      tooltip,
    })
  }, [rows, isLine, metric, t, copy.millionSuffix])

  const formatDatumValue = (value: number) => {
    if (metric === 'revenue' || metric === 'avgOrder') {
      return t.formatMoney(value)
    }
    if (metric === 'cancelled') {
      return t.formatNumber(value / 100, {
        style: 'percent',
        maximumFractionDigits: 1,
      })
    }
    return t.formatNumber(value)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>{metricLabel}</CardTitle>
          <CardDescription>{copy.metricDescriptions[metric]}</CardDescription>
        </div>
        <span className="text-xs text-muted-foreground">{periodLabel}</span>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {copy.emptySeries}
          </p>
        ) : (
          <ChartContainer config={chartConfig}>
            <Chart
              definition={definition}
              ariaLabel={copy.chartAria(metricLabel)}
              height={280}
              renderTooltipBody={({ points }) => {
                const point = points[0]
                if (!point) return null
                const title = point.datum.partial
                  ? `${point.datum.label} · ${copy.partialNote}`
                  : point.datum.label
                return (
                  <ChartTooltipContent
                    dir={dir}
                    title={title}
                    indicator={isLine ? 'line' : 'dot'}
                    rows={[
                      {
                        label: metricLabel,
                        value: formatDatumValue(point.datum.value),
                        color: 'var(--color-active)',
                      },
                      ...(metric === 'cancelled'
                        ? [
                            {
                              label: copy.cancelledCountLabel,
                              value: t.formatNumber(point.datum.cancelledCount),
                            },
                          ]
                        : []),
                    ]}
                  />
                )
              }}
            />
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
