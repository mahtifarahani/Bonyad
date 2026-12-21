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
  ChartLegend,
  ChartTooltipContent,
} from '@bonyad/ui/chart'
import { defineChart } from '@tanstack/charts'
import { pie, polar, radialArc, radialText } from '@tanstack/charts/polar'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { OrderStatus, StatusBreakdownItem } from '../../types'

const STATUS_COLORS: Record<OrderStatus, string> = {
  shipped: 'var(--chart-1)',
  paid: 'var(--chart-2)',
  pending: 'var(--chart-3)',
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
        color: STATUS_COLORS[item.status],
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

  const definition = useMemo(() => {
    const slices = pie(chartRows, { value: 'count', gapAngle: 0.03 })
    return defineChart({
      marks: [
        polar({
          inset: 8,
          radiusRatio: 0.88,
          marks: [
            radialArc(slices, {
              innerRadius: ({ radius }) => radius * 0.62,
              cornerRadius: 4,
              color: 'status',
              key: 'status',
            }),
            radialText([{ label: t.formatNumber(totalCount) }], {
              angle: 0,
              radius: 0,
              text: 'label',
              fill: 'var(--foreground)',
              fontSize: 22,
              fontWeight: 700,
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
        range: chartRows.map((row) => STATUS_COLORS[row.status]),
      },
      tooltip,
    })
  }, [chartRows, totalCount, t])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{copy.statusChart.title}</CardTitle>
        <CardDescription>{copy.statusChart.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <Chart
            definition={definition}
            ariaLabel={copy.statusChart.ariaLabel}
            height={260}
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
                            {new Intl.NumberFormat(
                              locale === 'fa' ? 'fa-IR' : 'en-US',
                              {
                                style: 'percent',
                                maximumFractionDigits: 1,
                              },
                            ).format(datum.fraction)}
                            )
                          </span>
                        </span>
                      ),
                      color: STATUS_COLORS[datum.status],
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
          <ChartLegend />
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
