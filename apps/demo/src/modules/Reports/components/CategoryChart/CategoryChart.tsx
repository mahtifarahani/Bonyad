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
import { barY, defineChart, group } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useReportsCopy } from '../../messages'
import type { CategoryPerformanceItem } from '../../types'

interface CategoryChartProps {
  data: CategoryPerformanceItem[]
  className?: string
}

export function CategoryChart({ data, className }: CategoryChartProps) {
  const { locale, dir } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useReportsCopy(locale)

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      revenue: {
        label: copy.categoryChart.revenueSeries,
        color: 'var(--chart-1)',
      },
      units: {
        label: copy.categoryChart.unitsSeries,
        color: 'var(--chart-2)',
      },
    }),
    [copy.categoryChart.revenueSeries, copy.categoryChart.unitsSeries],
  )

  const rows = useMemo(
    () =>
      data.flatMap((item) => {
        const categoryLabel = copy.categories[item.category]
        return [
          {
            category: categoryLabel,
            metric: 'revenue' as const,
            metricLabel: copy.categoryChart.revenueSeries,
            value: Number((item.revenue / 1_000_000).toFixed(1)),
            rawRevenue: item.revenue,
            rawUnits: item.units,
            marginPct: item.marginPct,
          },
          {
            category: categoryLabel,
            metric: 'units' as const,
            metricLabel: copy.categoryChart.unitsSeries,
            value: item.units,
            rawRevenue: item.revenue,
            rawUnits: item.units,
            marginPct: item.marginPct,
          },
        ]
      }),
    [data, copy.categories, copy.categoryChart],
  )

  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(rows, {
            x: 'category',
            y: 'value',
            z: 'metric',
            color: 'metric',
            layout: group({ padding: 0.16 }),
            radius: { end: 4 },
          }),
        ],
        scales: {
          x: {
            scale: () => scaleBand<string>().padding(0.25),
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
                format: (value) => t.formatNumber(Number(value)),
              },
            },
          },
        },
        color: {
          domain: ['revenue', 'units'],
          range: ['var(--color-revenue)', 'var(--color-units)'],
        },
        focus: 'group-x',
        tooltip,
      }),
    [rows, t],
  )

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{copy.categoryChart.title}</CardTitle>
        <CardDescription>{copy.categoryChart.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <Chart
            definition={definition}
            ariaLabel={copy.categoryChart.ariaLabel}
            height={280}
            renderTooltipBody={({ points }) => {
              const first = points[0]
              if (!first) return null
              return (
                <ChartTooltipContent
                  dir={dir}
                  title={first.datum.category}
                  rows={[
                    ...points.map((point) => ({
                      label: point.datum.metricLabel,
                      value:
                        point.datum.metric === 'revenue'
                          ? t.formatMoney(point.datum.rawRevenue)
                          : t.formatNumber(point.datum.rawUnits),
                      color: point.color,
                    })),
                    {
                      label: copy.categoryChart.marginLabel,
                      value: t.formatNumber(first.datum.marginPct / 100, {
                        style: 'percent',
                        maximumFractionDigits: 1,
                      }),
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
