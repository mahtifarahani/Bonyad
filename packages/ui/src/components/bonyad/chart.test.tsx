import { barY, defineChart } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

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
