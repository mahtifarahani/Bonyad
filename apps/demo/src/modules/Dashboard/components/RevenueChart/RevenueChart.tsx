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
import { areaY, defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { RevenuePoint } from '../../types'

interface RevenueChartProps {
  data: RevenuePoint[]
  className?: string
}

export function RevenueChart({ data, className }: RevenueChartProps) {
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
        label: locale === 'en' ? point.labelEn : point.labelFa,
        revenue: point.revenue,
        orders: point.orders,
      })),
    [data, locale],
  )

  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          areaY(rows, {
            x: 'label',
            y: 'revenue',
            fill: 'var(--color-revenue)',
            fillOpacity: 0.2,
          }),
          lineY(rows, {
            x: 'label',
            y: 'revenue',
            stroke: 'var(--color-revenue)',
            strokeWidth: 2,
            points: true,
          }),
        ],
        scales: {
          x: {
            scale: () => scalePoint<string>().padding(0.2),
            axis: { line: false, ticks: { size: 0 } },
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

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{copy.revenueChart.title}</CardTitle>
        <CardDescription>{copy.revenueChart.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <Chart
            definition={definition}
            ariaLabel={copy.revenueChart.ariaLabel}
            height={260}
            renderTooltipBody={({ points }) => {
              const point = points[0]
              if (!point) return null
              return (
                <ChartTooltipContent
                  dir={dir}
                  title={point.datum.label}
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
      </CardContent>
    </Card>
  )
}
