import { useMemo } from 'react'
import {
  Chart,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  type ChartConfig,
} from '@bonyad/ui/chart'
import { useLocale } from '@bonyad/ui/locale'
import { defineChart, lineY } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'

const ROWS = [
  { month: 'فروردین', channel: 'desktop', label: 'دسکتاپ', visitors: 186 },
  { month: 'فروردین', channel: 'mobile', label: 'موبایل', visitors: 80 },
  { month: 'اردیبهشت', channel: 'desktop', label: 'دسکتاپ', visitors: 305 },
  { month: 'اردیبهشت', channel: 'mobile', label: 'موبایل', visitors: 200 },
  { month: 'خرداد', channel: 'desktop', label: 'دسکتاپ', visitors: 237 },
  { month: 'خرداد', channel: 'mobile', label: 'موبایل', visitors: 120 },
  { month: 'تیر', channel: 'desktop', label: 'دسکتاپ', visitors: 173 },
  { month: 'تیر', channel: 'mobile', label: 'موبایل', visitors: 190 },
  { month: 'مرداد', channel: 'desktop', label: 'دسکتاپ', visitors: 209 },
  { month: 'مرداد', channel: 'mobile', label: 'موبایل', visitors: 130 },
  { month: 'شهریور', channel: 'desktop', label: 'دسکتاپ', visitors: 214 },
  { month: 'شهریور', channel: 'mobile', label: 'موبایل', visitors: 140 },
]

const config = {
  desktop: { label: 'دسکتاپ', color: 'var(--chart-1)' },
  mobile: { label: 'موبایل', color: 'var(--chart-2)' },
} satisfies ChartConfig

export default function ChartLine() {
  const { formatNumber } = useLocale()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          lineY(ROWS, {
            x: 'month',
            y: 'visitors',
            z: 'channel',
            color: 'channel',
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
        ariaLabel="مقایسهٔ خطی بازدید دسکتاپ و موبایل"
        height={220}
        renderTooltipBody={({ points }) => (
          <ChartTooltipContent
            dir="rtl"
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
