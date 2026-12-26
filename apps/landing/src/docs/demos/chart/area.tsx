import { useMemo } from 'react'
import { Chart, ChartTooltipContent, type ChartConfig } from '@bonyad/ui/chart'
import { useLocale } from '@bonyad/ui/locale'
import { areaY, defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'

const DATA = [
  { month: 'January', desktop: 186 },
  { month: 'February', desktop: 305 },
  { month: 'March', desktop: 237 },
  { month: 'April', desktop: 173 },
  { month: 'May', desktop: 209 },
  { month: 'June', desktop: 214 },
]

const config = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
} satisfies ChartConfig

export default function ChartArea() {
  const { formatNumber } = useLocale()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          areaY(DATA, {
            x: 'month',
            y: 'desktop',
            fill: 'var(--color-desktop)',
            fillOpacity: 0.25,
          }),
          lineY(DATA, {
            x: 'month',
            y: 'desktop',
            stroke: 'var(--color-desktop)',
            strokeWidth: 2,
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
            axis: { line: false, ticks: { size: 0 } },
          },
        },
        focus: 'nearest-x',
        tooltip,
      }),
    [],
  )

  return (
    <Chart
      config={config}
      className="w-full max-w-lg"
      definition={definition}
      ariaLabel="Desktop visitors over six months"
      height={220}
      renderTooltipBody={({ points }) => {
        const point = points[0]
        if (!point) return null
        return (
          <ChartTooltipContent
            title={point.datum.month}
            indicator="line"
            rows={[
              {
                label: 'Desktop',
                value: formatNumber(point.datum.desktop),
                color: 'var(--color-desktop)',
              },
            ]}
          />
        )
      }}
    />
  )
}
