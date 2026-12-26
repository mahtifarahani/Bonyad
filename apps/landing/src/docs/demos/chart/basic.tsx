import { useMemo } from 'react'
import {
  Chart,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  type ChartConfig,
} from '@bonyad/ui/chart'
import { useLocale } from '@bonyad/ui/locale'
import { barY, defineChart, group } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'

const ROWS = [
  { month: 'January', channel: 'desktop', label: 'Desktop', visitors: 186 },
  { month: 'January', channel: 'mobile', label: 'Mobile', visitors: 80 },
  { month: 'February', channel: 'desktop', label: 'Desktop', visitors: 305 },
  { month: 'February', channel: 'mobile', label: 'Mobile', visitors: 200 },
  { month: 'March', channel: 'desktop', label: 'Desktop', visitors: 237 },
  { month: 'March', channel: 'mobile', label: 'Mobile', visitors: 120 },
  { month: 'April', channel: 'desktop', label: 'Desktop', visitors: 173 },
  { month: 'April', channel: 'mobile', label: 'Mobile', visitors: 190 },
  { month: 'May', channel: 'desktop', label: 'Desktop', visitors: 209 },
  { month: 'May', channel: 'mobile', label: 'Mobile', visitors: 130 },
  { month: 'June', channel: 'desktop', label: 'Desktop', visitors: 214 },
  { month: 'June', channel: 'mobile', label: 'Mobile', visitors: 140 },
]

const config = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig

export default function ChartBasic() {
  const { formatNumber } = useLocale()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(ROWS, {
            x: 'month',
            y: 'visitors',
            z: 'channel',
            color: 'channel',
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
            axis: { line: false, ticks: { size: 0 } },
          },
        },
        color: {
          domain: ['desktop', 'mobile'],
          range: ['var(--color-desktop)', 'var(--color-mobile)'],
        },
        focus: 'group-x',
        tooltip,
      }),
    [],
  )

  return (
    <ChartContainer config={config} className="w-full max-w-lg">
      <Chart
        definition={definition}
        ariaLabel="Desktop and mobile visitors in the first six months of the year"
        height={220}
        renderTooltipBody={({ points }) => (
          <ChartTooltipContent
            title={String(points[0]?.xValue ?? '')}
            rows={points.map((point) => ({
              label: point.datum.label,
              value: formatNumber(point.datum.visitors),
              color: point.color,
            }))}
          />
        )}
      />
      <ChartLegend />
    </ChartContainer>
  )
}
