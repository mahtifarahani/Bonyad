import { useMemo } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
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
  ChartLegend,
  ChartTooltipContent,
} from '@bonyad/ui/chart'
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
} from '@tabler/icons-react'
import { areaY, defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { DashboardKpis, RevenuePoint } from '../../types'

interface RevenueChartProps {
  data: RevenuePoint[]
  kpis: Pick<DashboardKpis, 'totalRevenue' | 'revenueChangePct'>
  className?: string
}

export function RevenueChart({ data, kpis, className }: RevenueChartProps) {
  const { locale, dir } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      revenue: {
        label: copy.revenueChart.seriesRevenue,
        color: 'var(--chart-1)',
      },
    }),
    [copy.revenueChart.seriesRevenue],
  )

  const rows = useMemo(
    () =>
      data.map((point) => ({
        key: point.key,
        label: point.label,
        revenue: point.revenue,
        orders: point.orders,
        partial: point.partial,
      })),
    [data],
  )

  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          areaY(rows, {
            x: 'key',
            y: 'revenue',
            fill: 'var(--color-revenue)',
            fillOpacity: 0.18,
          }),
          lineY(rows, {
            x: 'key',
            y: 'revenue',
            stroke: 'var(--color-revenue)',
            strokeWidth: 2,
            points: true,
          }),
        ],
        scales: {
          x: {
            scale: () => scalePoint<string>().padding(0.2),
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (value) =>
                  rows.find((row) => row.key === value)?.label ?? String(value),
              },
            },
          },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (value) => {
                  const millions = Number(value) / 1_000_000
                  return `${t.formatNumber(millions, { maximumFractionDigits: 1 })}${copy.revenueChart.millionSuffix}`
                },
              },
            },
          },
        },
        focus: 'nearest-x',
        tooltip,
      }),
    [rows, t, copy.revenueChart.millionSuffix],
  )

  const change = kpis.revenueChangePct
  const changeColor =
    change === null
      ? 'secondary'
      : change > 0
        ? 'success'
        : change < 0
          ? 'destructive'
          : 'secondary'
  const ChangeIcon =
    change === null || change === 0
      ? IconMinus
      : change > 0
        ? IconArrowUpRight
        : IconArrowDownRight

  return (
    <Card className={className}>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>{copy.revenueChart.title}</CardTitle>
            <CardDescription>{copy.revenueChart.description}</CardDescription>
          </div>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <span className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {t.formatMoney(kpis.totalRevenue)}
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {change !== null ? (
                <>
                  <Badge
                    variant="secondary"
                    color={changeColor}
                    className="gap-1"
                  >
                    <ChangeIcon className="size-3" aria-hidden="true" />
                    <span dir="ltr">
                      {t.formatNumber(change / 100, {
                        style: 'percent',
                        maximumFractionDigits: 1,
                        signDisplay: 'exceptZero',
                      })}
                    </span>
                  </Badge>
                  <span>{copy.kpis.vsPrevious}</span>
                </>
              ) : (
                <span>{copy.kpis.noComparison}</span>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {copy.revenueChart.empty}
          </p>
        ) : (
          <ChartContainer config={chartConfig}>
            <Chart
              definition={definition}
              ariaLabel={copy.revenueChart.ariaLabel}
              height={290}
              renderTooltipBody={({ points }) => {
                const point = points[0]
                if (!point) return null
                const title = point.datum.partial
                  ? `${point.datum.label} · ${copy.revenueChart.partialNote}`
                  : point.datum.label
                return (
                  <ChartTooltipContent
                    dir={dir}
                    title={title}
                    indicator="line"
                    rows={[
                      {
                        label: copy.revenueChart.seriesRevenue,
                        value: t.formatMoney(point.datum.revenue),
                        color: 'var(--color-revenue)',
                      },
                      {
                        label: copy.revenueChart.seriesOrders,
                        value: t.formatNumber(point.datum.orders),
                        color: 'var(--chart-2)',
                      },
                    ]}
                  />
                )
              }}
            />
            <ChartLegend />
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
