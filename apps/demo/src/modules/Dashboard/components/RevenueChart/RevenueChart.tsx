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
  areaY,
  Chart,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  defineChart,
  lineY,
  scaleLinear,
  scalePoint,
  tooltip,
  type ChartConfig,
} from '@bonyad/ui/chart'
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
} from '@tabler/icons-react'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { DashboardKpis, RevenuePoint } from '../../types'

const INTERVALS = 5

/** Round ticks from zero past `max`, always the same number, so both axes share the gridlines. */
function axisTicks(max: number) {
  const raw = Math.max(max, INTERVALS) / INTERVALS
  const power = 10 ** Math.floor(Math.log10(raw))
  const step =
    ([1, 2, 3, 4, 5, 6, 8].find((n) => n * power >= raw) ?? 10) * power
  return Array.from({ length: INTERVALS + 1 }, (_, i) => i * step)
}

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
        label: copy.revenueChart.axisRevenue,
        color: 'var(--chart-1)',
      },
      orders: {
        label: copy.revenueChart.axisOrders,
        color: 'var(--chart-2)',
      },
    }),
    [copy.revenueChart],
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

  const definition = useMemo(() => {
    // The larger headroom keeps the orders line away from the revenue line.
    const revenueTicks = axisTicks(
      Math.max(...rows.map((row) => row.revenue)) * 1.15,
    )
    const ordersTicks = axisTicks(
      Math.max(...rows.map((row) => row.orders)) * 1.7,
    )
    return defineChart({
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
        lineY(rows, {
          x: 'key',
          y: 'orders',
          yScale: 'orders',
          stroke: 'var(--color-orders)',
          strokeWidth: 2,
          points: true,
        }),
      ],
      scales: {
        x: {
          // Room at each end, so no month touches an axis' zero.
          scale: () => scalePoint<string>().padding(0.5),
          axis: {
            line: false,
            ticks: {
              size: 0,
              // Every second label once there are many, so none collide.
              values: rows
                .filter(
                  (_, i) => rows.length <= 6 || (rows.length - i) % 2 === 1,
                )
                .map((row) => row.key),
              format: (value) =>
                rows.find((row) => row.key === value)?.label ?? String(value),
            },
          },
        },
        y: {
          scale: scaleLinear().domain([0, revenueTicks[INTERVALS]!]),
          grid: true,
          axis: {
            line: false,
            ticks: {
              size: 0,
              values: revenueTicks,
              format: (value) => {
                const millions = Number(value) / 1_000_000
                return `${t.formatNumber(millions, { maximumFractionDigits: 1 })}${copy.revenueChart.millionSuffix}`
              },
            },
          },
        },
        orders: {
          channel: 'y',
          side: 'right',
          scale: scaleLinear().domain([0, ordersTicks[INTERVALS]!]),
          axis: {
            line: false,
            ticks: {
              size: 0,
              values: ordersTicks,
              format: (value) => t.formatNumber(Number(value)),
            },
          },
        },
      },
      focus: 'nearest-x',
      tooltip,
    })
  }, [rows, t, copy.revenueChart.millionSuffix])

  const current = rows.at(-1)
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
                        color: 'var(--color-orders)',
                      },
                    ]}
                  />
                )
              }}
            />
            <ChartLegend />
            {current?.partial && (
              <p className="text-center text-xs text-muted-foreground">
                {current.label}: {copy.revenueChart.partialNote}
              </p>
            )}
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
