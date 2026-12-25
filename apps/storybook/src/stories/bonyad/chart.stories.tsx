import { useMemo } from 'react'
import { IconTrendingUp } from '@tabler/icons-react'
import { areaY, barY, defineChart, group, lineY } from '@tanstack/charts'
import { pie, polar, radialArc, radialText } from '@tanstack/charts/polar'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  Chart,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  type ChartConfig,
} from '@bonyad/ui/chart'
import { useLocale } from '@bonyad/ui/locale'

const meta = {
  title: 'Bonyad/Chart',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj

const monthlyData = [
  { month: 'فروردین', desktop: 186, mobile: 80 },
  { month: 'اردیبهشت', desktop: 305, mobile: 200 },
  { month: 'خرداد', desktop: 237, mobile: 120 },
  { month: 'تیر', desktop: 73, mobile: 190 },
  { month: 'مرداد', desktop: 209, mobile: 130 },
  { month: 'شهریور', desktop: 214, mobile: 140 },
]

const channelRows = monthlyData.flatMap((row) => [
  {
    month: row.month,
    channel: 'desktop',
    label: 'دسکتاپ',
    visitors: row.desktop,
  },
  {
    month: row.month,
    channel: 'mobile',
    label: 'موبایل',
    visitors: row.mobile,
  },
])

const channelConfig = {
  desktop: { label: 'دسکتاپ', color: 'var(--chart-1)' },
  mobile: { label: 'موبایل', color: 'var(--chart-2)' },
} satisfies ChartConfig

const browserData = [
  { browser: 'Chrome', visitors: 275 },
  { browser: 'Safari', visitors: 200 },
  { browser: 'Firefox', visitors: 287 },
  { browser: 'Edge', visitors: 173 },
  { browser: 'دیگر', visitors: 190 },
]

const browserConfig = {
  Chrome: { label: 'Chrome', color: 'var(--chart-1)' },
  Safari: { label: 'Safari', color: 'var(--chart-2)' },
  Firefox: { label: 'Firefox', color: 'var(--chart-3)' },
  Edge: { label: 'Edge', color: 'var(--chart-4)' },
  دیگر: { label: 'دیگر', color: 'var(--chart-5)' },
} satisfies ChartConfig

function BarChartCard() {
  const { formatNumber } = useLocale()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(channelRows, {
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
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (v) => formatNumber(Number(v)),
              },
            },
          },
        },
        color: {
          domain: ['desktop', 'mobile'],
          range: ['var(--color-desktop)', 'var(--color-mobile)'],
        },
        focus: 'group-x',
        tooltip,
      }),
    [formatNumber],
  )

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>نمودار میله‌ای</CardTitle>
        <CardDescription>فروردین تا شهریور ۱۴۰۵</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={channelConfig}>
          <Chart
            definition={definition}
            ariaLabel="بازدیدکنندگان دسکتاپ و موبایل در شش ماه نخست سال"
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
      </CardContent>
      <CardFooter className="flex-col items-start gap-1 text-xs">
        <div className="flex items-center gap-1.5 font-medium">
          این ماه ۵٫۲٪ رشد
          <IconTrendingUp className="size-4" />
        </div>
        <div className="text-muted-foreground">
          مجموع بازدیدکنندگان ۶ ماه گذشته
        </div>
      </CardFooter>
    </Card>
  )
}

function AreaChartCard() {
  const { formatNumber } = useLocale()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          areaY(monthlyData, {
            x: 'month',
            y: 'desktop',
            fill: 'var(--color-desktop)',
            fillOpacity: 0.25,
          }),
          lineY(monthlyData, {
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
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (v) => formatNumber(Number(v)),
              },
            },
          },
        },
        focus: 'nearest-x',
        tooltip,
      }),
    [formatNumber],
  )

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>نمودار ناحیه‌ای</CardTitle>
        <CardDescription>بازدیدکنندگان دسکتاپ در ۶ ماه گذشته</CardDescription>
      </CardHeader>
      <CardContent>
        <Chart
          config={{ desktop: channelConfig.desktop }}
          definition={definition}
          ariaLabel="روند بازدیدکنندگان دسکتاپ"
          height={220}
          renderTooltipBody={({ points }) => {
            const point = points[0]
            if (!point) return null
            return (
              <ChartTooltipContent
                dir="rtl"
                title={point.datum.month}
                indicator="line"
                rows={[
                  {
                    label: 'دسکتاپ',
                    value: formatNumber(point.datum.desktop),
                    color: 'var(--color-desktop)',
                  },
                ]}
              />
            )
          }}
        />
      </CardContent>
    </Card>
  )
}

function LineChartCard() {
  const { formatNumber } = useLocale()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          lineY(channelRows, {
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
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (v) => formatNumber(Number(v)),
              },
            },
          },
        },
        color: {
          domain: ['desktop', 'mobile'],
          range: ['var(--color-desktop)', 'var(--color-mobile)'],
        },
        focus: 'group-x',
        tooltip,
      }),
    [formatNumber],
  )

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>نمودار خطی</CardTitle>
        <CardDescription>مقایسهٔ دسکتاپ و موبایل</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={channelConfig}>
          <Chart
            definition={definition}
            ariaLabel="مقایسهٔ خطی بازدید دسکتاپ و موبایل"
            height={220}
          />
          <ChartLegend />
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

function DonutChartCard() {
  const { formatNumber } = useLocale()
  const total = useMemo(
    () => browserData.reduce((sum, item) => sum + item.visitors, 0),
    [],
  )
  const definition = useMemo(() => {
    const slices = pie(browserData, { value: 'visitors', gapAngle: 0.03 })
    return defineChart({
      marks: [
        polar({
          inset: 8,
          radiusRatio: 0.88,
          marks: [
            radialArc(slices, {
              innerRadius: ({ radius }) => radius * 0.62,
              cornerRadius: 4,
              color: 'browser',
              key: 'browser',
            }),
            radialText([{ label: formatNumber(total) }], {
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
        domain: browserData.map((row) => row.browser),
        range: [
          'var(--chart-1)',
          'var(--chart-2)',
          'var(--chart-3)',
          'var(--chart-4)',
          'var(--chart-5)',
        ],
      },
      tooltip,
    })
  }, [total, formatNumber])

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>نمودار حلقه‌ای</CardTitle>
        <CardDescription>سهم مرورگرها از بازدیدکنندگان</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={browserConfig}>
          <Chart
            definition={definition}
            ariaLabel="سهم مرورگرها از مجموع بازدیدکنندگان"
            height={220}
          />
          <ChartLegend />
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export const AllCharts: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <BarChartCard />
      <AreaChartCard />
      <LineChartCard />
      <DonutChartCard />
    </div>
  ),
}
