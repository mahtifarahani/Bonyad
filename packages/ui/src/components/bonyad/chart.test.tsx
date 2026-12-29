import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderPersian } from '@/test/persian'

import {
  barY,
  Chart,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  defineChart,
  lineY,
  pie,
  polar,
  radialArc,
  radialText,
  scaleBand,
  scaleLinear,
  scaleUtc,
  tooltip,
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

  it('uses an explicit lineY domain for a scale instance and infers it for a factory', () => {
    const rows = [
      { day: '1', rate: 8 },
      { day: '2', rate: 12 },
      { day: '3', rate: 14 },
    ]
    const makeScale = () => scaleLinear().domain([0, 15])
    const definition = (
      scale: ReturnType<typeof makeScale> | typeof makeScale,
    ) =>
      defineChart({
        marks: [lineY(rows, { x: 'day', y: 'rate' })],
        scales: { x: { scale: () => scaleBand<string>() }, y: { scale } },
      })
    const { container } = renderPersian(
      <>
        <Chart
          definition={definition(makeScale())}
          ariaLabel="دامنه ثابت"
          width={400}
          height={220}
        />
        <Chart
          definition={definition(makeScale)}
          ariaLabel="دامنه خودکار"
          width={400}
          height={220}
        />
      </>,
    )
    for (const [index, svg] of Array.from(
      container.querySelectorAll('svg'),
    ).entries()) {
      const ticks = Array.from(
        svg.querySelectorAll('text'),
        (node) => node.textContent,
      )
      expect(ticks.includes('۰')).toBe(index === 0)
    }
    expect(container.querySelectorAll('svg')).toHaveLength(2)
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

  it('excludes polar radialText centre labels from interactive focus points while keeping slice tooltips working', () => {
    const rows = [
      { status: 'pending', label: 'در انتظار', count: 4 },
      { status: 'paid', label: 'پرداخت‌شده', count: 6 },
      { status: 'shipped', label: 'ارسال‌شده', count: 6 },
    ]
    const slices = pie(rows, { value: 'count', gapAngle: 0.015 })
    const donutDef = defineChart({
      marks: [
        polar({
          inset: 8,
          radiusRatio: 0.88,
          marks: [
            radialArc(slices, {
              innerRadius: ({ radius }) => radius * 0.62,
              color: 'status',
              key: 'status',
              stroke: 'none',
            }),
            radialText([{ label: '۱۶' }], {
              angle: 0,
              radius: 0,
              dy: -8,
              text: 'label',
              fontSize: 20,
              fontWeight: 700,
              anchor: 'middle',
              baseline: 'middle',
            }),
            radialText([{ label: 'سفارش' }], {
              angle: 0,
              radius: 0,
              dy: 12,
              text: 'label',
              fontSize: 11,
              fontWeight: 500,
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
        domain: rows.map((row) => row.status),
        range: ['var(--chart-3)', 'var(--chart-2)', 'var(--chart-1)'],
      },
      tooltip,
    })

    let renderedPoints: Array<{ markId: string; key: string }> = []
    let focusFirstSlice: (() => void) | undefined
    let clearFocus: (() => void) | undefined

    const { container } = renderPersian(
      <Chart
        definition={donutDef}
        ariaLabel="توزیع وضعیت سفارش‌ها"
        width={320}
        height={210}
        onRender={({ scene, interaction }) => {
          renderedPoints = scene.points.map((point) => ({
            markId: point.markId,
            key: point.key,
          }))
          focusFirstSlice = () => {
            const first = scene.points[0]
            if (first) interaction.setControlledFocus(first)
          }
          clearFocus = () => interaction.setControlledFocus(null)
        }}
        renderTooltipBody={({ points }) => {
          const point = points[0]
          if (!point || !('status' in point.datum)) return null
          return (
            <ChartTooltipContent
              title={point.datum.label}
              rows={[{ label: 'تعداد', value: String(point.datum.count) }]}
            />
          )
        }}
      />,
    )

    // Both stacked centre labels render, but neither becomes a focusable point.
    const labels = [
      ...container.querySelectorAll('.ts-chart__radial-text text'),
    ]
    expect(labels.map((el) => el.textContent)).toEqual(['۱۶', 'سفارش'])
    expect(renderedPoints).toHaveLength(3)
    expect(
      renderedPoints.every((point) => !point.markId.includes('radial-text')),
    ).toBe(true)

    // Focusing a slice shows the tooltip (regression check: static definitions keep `tooltip`).
    act(() => {
      focusFirstSlice?.()
    })
    const tooltipEl = container.querySelector('.ts-chart-tooltip')
    expect(tooltipEl).toBeTruthy()
    expect(tooltipEl?.hasAttribute('hidden')).toBe(false)
    expect(tooltipEl?.textContent).toContain('در انتظار')

    // Clearing focus hides the tooltip again.
    act(() => {
      clearFocus?.()
    })
    expect(tooltipEl?.hasAttribute('hidden')).toBe(true)
  })

  it('rejects malicious id, config keys, and color values from injecting into <style>', () => {
    const { container: badId } = render(
      <ChartContainer
        id={'x]{}</style><script>alert(1)</script>'}
        config={sampleConfig}
      >
        <div />
      </ChartContainer>,
    )
    expect(badId.querySelector('style')).toBeNull()

    const { container: badEntries } = render(
      <ChartContainer
        id="safe-chart"
        config={{
          safe: { label: 'Safe', color: 'var(--chart-1)' },
          'bad;}</style><script>alert(1)</script>': {
            label: 'Bad Key',
            color: 'red',
          },
          xssColor: {
            label: 'XSS',
            color: '</style><script>alert(1)</script>',
          },
          urlColor: {
            label: 'URL',
            color: 'red; background: url(javascript:alert(1))',
          },
          commentColor: {
            label: 'Comment',
            color: 'red /* inject */',
          },
          multilineColor: {
            label: 'Multiline',
            color: 'red\n} body { display: none }',
          },
          themeInject: {
            label: 'Theme',
            theme: {
              light: 'URL(https://evil.example/x)',
              dark: 'var(--chart-2)',
            },
          },
        }}
      >
        <div />
      </ChartContainer>,
    )

    const css = badEntries.querySelector('style')?.textContent ?? ''
    expect(css).toContain('--color-safe: var(--chart-1);')
    expect(css).toContain('--color-themeInject: var(--chart-2);')
    expect(css).not.toContain('script')
    expect(css).not.toContain('url(')
    expect(css).not.toContain('URL(')
    expect(css).not.toContain('javascript:')
    expect(css).not.toContain('/*')
    expect(css).not.toContain('display: none')
    expect(css).not.toContain('xssColor')
    expect(css).not.toContain('urlColor')
    expect(css).not.toContain('commentColor')
    expect(css).not.toContain('multilineColor')
  })
})
