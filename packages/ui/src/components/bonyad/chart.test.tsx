import { barY, defineChart, lineY } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scaleUtc } from '@tanstack/charts/scales/time'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderPersian } from '@/test/persian'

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

  it('shows the axes in the digits of the locale', () => {
    const chart = (
      <Chart
        definition={sampleDefinition}
        ariaLabel="chart"
        width={400}
        height={220}
      />
    )
    const { container, unmount } = renderPersian(chart)
    expect(container.querySelector('svg')?.textContent).toContain('۳۰۰')
    expect(container.querySelector('svg')?.textContent).not.toMatch(/\d/)
    unmount()
    const english = render(chart)
    expect(english.container.querySelector('svg')?.textContent).toContain('300')
  })

  it('formats dates and responsive definitions too, and keeps a `format` of the app', () => {
    const rows = [
      { at: new Date('2026-12-01'), total: 10_000 },
      { at: new Date('2026-12-09'), total: 30_000 },
    ]
    const { container } = renderPersian(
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

  it('uses 13px axis labels in Arabic script and 11px elsewhere', () => {
    const fa = renderPersian(
      <Chart
        definition={sampleDefinition}
        ariaLabel="chart"
        width={300}
        height={200}
      />,
    )
    const faSizes = [
      ...fa.container.querySelectorAll('.ts-chart__axes text'),
    ].map((el) => el.getAttribute('font-size'))
    expect(faSizes.length).toBeGreaterThan(0)
    expect(faSizes.every((s) => s === '13')).toBe(true)
    fa.unmount()

    const en = render(
      <Chart
        definition={sampleDefinition}
        ariaLabel="chart"
        width={300}
        height={200}
      />,
    )
    const enSizes = [
      ...en.container.querySelectorAll('.ts-chart__axes text'),
    ].map((el) => el.getAttribute('font-size'))
    expect(enSizes.length).toBeGreaterThan(0)
    expect(enSizes.every((s) => s === '11')).toBe(true)
  })

  it('thins 12-month categorical labels evenly by every nth label', () => {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ]
    const def = defineChart({
      marks: [
        barY(
          months.map((m, i) => ({ m, v: (i + 1) * 10 })),
          { x: 'm', y: 'v' },
        ),
      ],
      scales: {
        x: { scale: () => scaleBand<string>().padding(0.2) },
        y: { scale: scaleLinear, nice: true },
      },
    })
    const { container } = render(
      <Chart definition={def} ariaLabel="months" width={360} height={220} />,
    )
    const xLabels = [...container.querySelectorAll('.ts-chart__axes text')]
      .map((el) => el.textContent ?? '')
      .filter((t) => months.includes(t))
    expect(xLabels.length).toBeGreaterThanOrEqual(2)
    expect(xLabels.length).toBeLessThan(12)
    const indices = xLabels.map((m) => months.indexOf(m))
    const diffs = indices.slice(1).map((v, i) => v - indices[i])
    expect(new Set(diffs).size).toBe(1)
  })

  it('renders a sensible empty state instead of a 0-1 scale when a Cartesian chart has no rows', () => {
    const emptyDef = defineChart({
      marks: [
        barY([] as Array<{ month: string; total: number }>, {
          x: 'month',
          y: 'total',
        }),
      ],
      scales: {
        x: { scale: () => scaleBand<string>() },
        y: { scale: scaleLinear },
      },
    })
    const { container } = renderPersian(
      <Chart definition={emptyDef} ariaLabel="فروش" width={400} height={220} />,
    )
    expect(
      container.querySelector('[data-slot="chart-empty"]')?.textContent,
    ).toBe('موردی پیدا نشد')
    expect(container.querySelector('svg')).toBeNull()
  })
})
