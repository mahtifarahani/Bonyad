// Stacked bars (one row per bar segment) with a Persian tooltip and a typed axis `format`.
// Side by side: `layout: group()` from '@tanstack/charts' in `barY`. One series: no `color`.
import { useMemo } from 'react'
import { barY, defineChart } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { Chart, ChartTooltipContent } from '@/components/bonyad/chart'
import { formatMoney, formatNumber } from '@/lib/persian'

type Sale = { month: string; branch: string; total: number }

export function SalesByBranch({ rows }: { rows: Sale[] }) {
  const definition = useMemo(
    () =>
      defineChart({
        marks: [barY(rows, { x: 'month', y: 'total', color: 'branch' })],
        scales: {
          x: { scale: () => scaleBand<string>().padding(0.25) },
          y: {
            scale: scaleLinear,
            grid: true,
            axis: {
              ticks: {
                format: (value: number) => `${formatNumber(value / 1e6)} م`,
              },
            },
          },
        },
        color: {
          domain: ['تهران', 'شیراز'],
          range: ['var(--chart-1)', 'var(--chart-2)'],
        },
        tooltip,
      }),
    [rows],
  )
  return (
    <Chart
      definition={definition}
      ariaLabel="فروش هر شعبه"
      height={240}
      // The hovered row is `ctx.primaryPoint?.datum`; `ctx.points` are all rows in focus.
      renderTooltipBody={(ctx) => {
        const row = ctx.primaryPoint?.datum
        if (!row) return null
        return (
          <ChartTooltipContent
            dir="rtl"
            title={row.month}
            rows={[
              {
                label: row.branch,
                value: formatMoney(row.total),
                color: ctx.primaryPoint?.color,
              },
            ]}
          />
        )
      }}
    />
  )
}
