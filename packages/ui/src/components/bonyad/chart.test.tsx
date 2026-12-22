import { barY, defineChart, lineY } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scaleUtc } from '@tanstack/charts/scales/time'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DirectionProvider } from '@/components/ui/direction'

import {
  Chart,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  type ChartConfig,
} from './chart'

const sampleData = [
  { month: 'فروردین', desktop: 186, mobile: 80 },
  { month: 'اردیبهشت', desktop: 305, mobile: 200 },
  { month: 'خرداد', desktop: 237, mobile: 120 },
]

const sampleConfig = {
  desktop: { label: 'دسکتاپ', color: 'var(--chart-1)' },
  mobile: { label: 'موبایل', color: 'var(--chart-2)' },
} satisfies ChartConfig

const sampleDefinition = defineChart({
  marks: [barY(sampleData, { x: 'month', y: 'desktop', radius: 4 })],
  scales: {
    x: { scale: () => scaleBand<string>().padding(0.25) },
    y: { scale: scaleLinear, nice: true, grid: true },
  },
})

describe('Chart', () => {
  it('renders a TanStack Chart SVG inside a themed LTR wrapper with accessible name', () => {
    const { container } = render(
      <Chart
        definition={sampleDefinition}
        config={sampleConfig}
        ariaLabel="بازدیدکنندگان ماهانه"
        width={400}
        height={220}
      />,
    )

    const root = container.querySelector('[data-slot="chart"]')
    expect(root).toBeTruthy()
    expect(root?.getAttribute('data-chart')).toMatch(/^chart-/)
    expect(root?.querySelector('[dir="ltr"]')).toBeTruthy()

    const svg = screen.getByRole('img', { name: 'بازدیدکنندگان ماهانه' })
    expect(svg.tagName.toLowerCase()).toBe('svg')
    expect(svg.classList.contains('ts-chart')).toBe(true)

    const style = root?.querySelector('style')
    expect(style?.textContent).toContain('--color-desktop: var(--chart-1);')
    expect(style?.textContent).toContain('--color-mobile: var(--chart-2);')
  })

  it('shares ChartContainer context with Chart and ChartLegend without duplicating data-slot="chart"', () => {
    const { container } = render(
      <ChartContainer config={sampleConfig}>
        <Chart
          definition={sampleDefinition}
          ariaLabel="نمودار فروش"
          width={400}
          height={200}
        />
        <ChartLegend />
      </ChartContainer>,
    )

    expect(container.querySelectorAll('[data-slot="chart"]')).toHaveLength(1)
    const legend = container.querySelector('[data-slot="chart-legend"]')
    expect(legend?.textContent).toContain('دسکتاپ')
    expect(legend?.textContent).toContain('موبایل')
  })

  it('shows the axes in Persian digits, and in Latin digits in LTR', () => {
    const chart = (
      <Chart
        definition={sampleDefinition}
        ariaLabel="chart"
        width={400}
        height={220}
      />
    )
    const { container, unmount } = render(chart)
    expect(container.querySelector('svg')?.textContent).toContain('۳۰۰')
    expect(container.querySelector('svg')?.textContent).not.toMatch(/\d/)
    unmount()
    const ltr = render(
      <DirectionProvider direction="ltr">{chart}</DirectionProvider>,
    )
    expect(ltr.container.querySelector('svg')?.textContent).toContain('300')
  })

  it('formats dates and responsive definitions too, and keeps a `format` of the app', () => {
    const rows = [
      { at: new Date('2026-12-01'), total: 10_000 },
      { at: new Date('2026-12-09'), total: 30_000 },
    ]
    const { container } = render(
      <Chart
        definition={defineChart(() => ({
          marks: [lineY(rows, { x: 'at', y: 'total' })],
          scales: {
            x: { scale: scaleUtc },
            y: {
              scale: scaleLinear,
              axis: {
                ticks: { format: (value: number) => `${value / 1000}k` },
              },
            },
          },
        }))}
        ariaLabel="chart"
        width={600}
        height={220}
      />,
    )
    const text = container.querySelector('svg')?.textContent
    expect(text).toContain('۱۴۰۵/۹/۱۰')
    expect(text).toContain('20k')
  })

  it('renders structured tooltip rows with ChartTooltipContent', () => {
    render(
      <ChartTooltipContent
        title="فروردین"
        rows={[
          {
            label: 'دسکتاپ',
            value: '۱۸۶',
            color: 'var(--chart-1)',
            active: true,
          },
          { label: 'موبایل', value: '۸۰', color: 'var(--chart-2)' },
        ]}
      />,
    )

    expect(screen.getByText('فروردین')).toBeTruthy()
    expect(screen.getByText('دسکتاپ')).toBeTruthy()
    expect(screen.getByText('۱۸۶')).toBeTruthy()
    expect(screen.getByText('موبایل')).toBeTruthy()
  })
})
