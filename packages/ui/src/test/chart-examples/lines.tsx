// Lines, one per series: `lineY` with `color: '<field>'`, coloured from the config
import { useMemo } from 'react'
import { defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import {
  Chart,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
} from '@/components/bonyad/chart'

type Visit = { month: string; channel: 'web' | 'app'; visits: number }

const config = {
  web: { label: 'وب', color: 'var(--chart-1)' },
  app: { label: 'اپ', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function VisitsChart({ rows }: { rows: Visit[] }) {
  const definition = useMemo(
    () =>
      defineChart({
        marks: [lineY(rows, { x: 'month', y: 'visits', color: 'channel' })],
        scales: {
          x: { scale: () => scalePoint<string>().padding(0.2) },
          y: { scale: scaleLinear, nice: true, grid: true },
        },
        color: {
          domain: ['web', 'app'],
          range: ['var(--color-web)', 'var(--color-app)'],
        },
      }),
    [rows],
  )
  return (
    <ChartContainer config={config}>
      <Chart definition={definition} ariaLabel="بازدید ماهانه" height={240} />
      <ChartLegend />
    </ChartContainer>
  )
}
