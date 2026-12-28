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
  ChartContainer,
  ChartTooltipContent,
  defineChart,
  pie,
  polar,
  radialArc,
  radialText,
  scaleLinear,
  tooltip,
  type ChartConfig,
} from '@bonyad/ui/chart'

import type { OrderStatus } from '@/modules/Orders/types'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { StatusBreakdownItem } from '../../types'

/** The status badge's colours, in the livelier `--chart-N` shade a large area needs. */
const ORDER_STATUS_CHART_COLORS: Record<OrderStatus, string> = {
  pending: 'var(--chart-3)',
  paid: 'var(--chart-2)',
  shipped: 'var(--chart-1)',
  cancelled: 'var(--chart-5)',
}

interface StatusBreakdownChartProps {
  data: StatusBreakdownItem[]
  className?: string
}

export function StatusBreakdownChart({
  data,
  className,
}: StatusBreakdownChartProps) {
  const { locale, dir } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)

  const totalCount = useMemo(
    () => data.reduce((sum, item) => sum + item.count, 0),
    [data],
  )

  const chartConfig = useMemo<ChartConfig>(() => {
    const config: ChartConfig = {}
    for (const item of data) {
      config[item.status] = {
        label: copy.statuses[item.status],
        color: ORDER_STATUS_CHART_COLORS[item.status],
      }
    }
    return config
  }, [data, copy.statuses])

  const chartRows = useMemo(
    () =>
      data.map((item) => ({
        status: item.status,
        label: copy.statuses[item.status],
        count: item.count,
        revenue: item.revenue,
      })),
    [data, copy.statuses],
  )

  // Stack the bold count above a short muted unit label so longer units never overlap the donut ring.
  const totalText = t.formatNumber(totalCount)

  const definition = useMemo(() => {
    const slices = pie(chartRows, { value: 'count', gapAngle: 0.015 })
    return defineChart({
      marks: [
        polar({
          inset: 8,
          radiusRatio: 0.88,
          marks: [
            radialArc(slices, {
              innerRadius: ({ radius }) => radius * 0.62,
              cornerRadius: 3,
              color: 'status',
              key: 'status',
              stroke: 'none',
            }),
            radialText([{ label: totalText }], {
              angle: 0,
              radius: 0,
              dy: -8,
              text: 'label',
              fill: 'var(--foreground)',
              fontSize: 20,
              fontWeight: 700,
              anchor: 'middle',
              baseline: 'middle',
            }),
            radialText([{ label: copy.statusChart.totalLabel }], {
              angle: 0,
              radius: 0,
              dy: 12,
              text: 'label',
              fill: 'var(--muted-foreground)',
              fontSize: 11,
              fontWeight: 500,
              anchor: 'middle',
              baseline: 'middle',
            }),
          ],
          scales: {
            angle: { scale: () => scaleLinear().domain([0, 1]) },
            radius: { scale: () => scaleLinear().domain([0, 1]) },
          },
        }),
      ],
      scales: { x: null, y: null },
      color: {
        domain: chartRows.map((row) => row.status),
        range: chartRows.map((row) => ORDER_STATUS_CHART_COLORS[row.status]),
      },
      tooltip,
    })
  }, [chartRows, totalText, copy.statusChart.totalLabel])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{copy.statusChart.title}</CardTitle>
        <CardDescription>{copy.statusChart.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {totalCount === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {copy.revenueChart.empty}
          </p>
        ) : (
          <>
            <ChartContainer config={chartConfig}>
              <Chart
                definition={definition}
                ariaLabel={copy.statusChart.ariaLabel}
                height={210}
                renderTooltipBody={({ points }) => {
                  const point = points[0]
                  if (!point || !('status' in point.datum)) return null
                  const datum = point.datum
                  return (
                    <ChartTooltipContent
                      dir={dir}
                      title={datum.label}
                      rows={[
                        {
                          label: copy.statusChart.countLabel,
                          value: (
                            <span className="inline-flex items-center gap-1">
                              <span>{t.formatNumber(datum.count)}</span>
                              <span className="text-muted-foreground">
                                (
                                {t.formatNumber(datum.fraction, {
                                  style: 'percent',
                                  maximumFractionDigits: 1,
                                })}
                                )
                              </span>
                            </span>
                          ),
                          color: ORDER_STATUS_CHART_COLORS[datum.status],
                        },
                        {
                          label: copy.statusChart.revenueLabel,
                          value: t.formatMoney(datum.revenue),
                        },
                      ]}
                    />
                  )
                }}
              />
            </ChartContainer>
            {/* The legend with its numbers, so nobody has to hover to read a slice. */}
            <ul className="divide-y divide-border/70">
              {chartRows.map((row) => (
                <li key={row.status} className="flex items-center gap-2 py-2">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-[3px]"
                    style={{
                      backgroundColor: ORDER_STATUS_CHART_COLORS[row.status],
                    }}
                  />
                  {row.label}
                  <span className="ms-auto font-medium">
                    {t.formatNumber(row.count)}
                  </span>
                  <span className="w-10 text-end text-xs text-muted-foreground">
                    {t.formatNumber(totalCount ? row.count / totalCount : 0, {
                      style: 'percent',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  )
}
