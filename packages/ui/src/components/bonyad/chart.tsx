import * as React from 'react'
import {
  Chart as TanStackChart,
  type ChartProps as TanStackChartProps,
  type ChartTooltipBodyRenderContext,
} from '@tanstack/charts/react/tooltip'
import type { ChartTheme, ChartValue } from '@tanstack/charts'
import { cn } from 'tailwind-variants'

import { formatDate, formatNumber } from '@/lib/persian'
import { useUiLocale } from '@/lib/ui-strings'

const THEMES = { light: '', dark: '.dark' } as const

const CHART_THEME_STYLE = {
  '--ts-chart-1': 'var(--chart-1)',
  '--ts-chart-2': 'var(--chart-2)',
  '--ts-chart-3': 'var(--chart-3)',
  '--ts-chart-4': 'var(--chart-4)',
  '--ts-chart-5': 'var(--chart-5)',
  '--ts-chart-6': 'var(--primary)',
  '--ts-chart-focus-fill': 'var(--background)',
  '--ts-chart-tooltip-background': 'var(--popover)',
  '--ts-chart-tooltip-color': 'var(--popover-foreground)',
  '--ts-chart-tooltip-border': '1px solid var(--border)',
  '--ts-chart-tooltip-border-radius': 'var(--radius-md)',
  '--ts-chart-tooltip-shadow': 'var(--shadow-overlay)',
  '--ts-chart-tooltip-font': '500 0.75rem/1.4 var(--font-sans)',
  '--ts-chart-tooltip-padding': '0.5rem 0.625rem',
} as React.CSSProperties

/**
 * Default TanStack Charts theme wired to Bonyad's CSS tokens. Pass it to
 * `defineChart({ ..., theme: chartTheme })` when explicit scene tokens are
 * preferred over inherited container CSS variables.
 */
const chartTheme: ChartTheme = {
  foreground: 'var(--foreground)',
  muted: 'var(--muted-foreground)',
  grid: 'var(--border)',
  background: 'transparent',
  palette: [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
  ],
}

/**
 * Series metadata for `ChartContainer`, `Chart`, `ChartLegend`, and
 * `ChartTooltipContent`. Each key creates a `--color-<key>` CSS variable on
 * the chart container and supplies its label and optional icon.
 */
type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType<{ className?: string }>
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>

type ChartContextValue = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextValue | null>(null)

/** Reads the nearest `ChartContainer` or `Chart` config. */
function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) {
    throw new Error(
      'useChart must be used within a <ChartContainer /> or <Chart />',
    )
  }
  return context
}

type ChartContainerProps = React.ComponentProps<'div'> & {
  /** Optional series labels, icons, and colours (`--color-<key>`). */
  config?: ChartConfig
}

/**
 * Themed wrapper for TanStack Charts (`@tanstack/charts`). Scopes Bonyad's
 * `--chart-1..5` palette and popover tooltip tokens onto `--ts-chart-*`, and
 * optionally emits `--color-<key>` variables from `config` for composed charts
 * and `ChartLegend`.
 *
 * @example
 * <ChartContainer config={chartConfig}>
 *   <Chart definition={definition} ariaLabel="فروش ماهانه" height={240} />
 *   <ChartLegend />
 * </ChartContainer>
 */
function ChartContainer({
  id,
  className,
  children,
  config = {},
  style,
  ...props
}: ChartContainerProps) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, '')}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        style={{ ...CHART_THEME_STYLE, ...style }}
        className={cn(
          'flex w-full flex-col text-xs text-foreground [&_.ts-chart]:outline-hidden [&_.ts-chart-host]:w-full [&_.ts-chart-tooltip]:z-20 [&_.ts-chart__axes_text]:fill-muted-foreground [&_.ts-chart__axes_text]:[fill-opacity:1] [&_.ts-chart__grid]:stroke-border [&_.ts-chart__grid]:[stroke-opacity:1]',
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {children}
      </div>
    </ChartContext.Provider>
  )
}

/** Injects `--color-<key>` CSS variables for a chart container in light and dark themes. */
function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorConfig = Object.entries(config).filter(
    ([, item]) => item.theme ?? item.color,
  )

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color =
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ??
      itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .filter(Boolean)
  .join('\n')}
}
`,
          )
          .join('\n'),
      }}
    />
  )
}

/** Tick labels in Persian digits: `۲۰٬۰۰۰`, `۱۴۰۵` (four digits stay together), a Jalali date, a time. */
function formatPersianTick(value: ChartValue): string | undefined {
  if (typeof value === 'number')
    return formatNumber(value, {
      useGrouping: 'min2',
      maximumFractionDigits: 10,
    })
  if (value instanceof Date) {
    // `new Date('2026-12-01')` and the ticks of `scaleUtc` are UTC midnights: that day.
    if (value.getTime() % 86_400_000 === 0)
      return formatDate(value, { dateStyle: 'short', timeZone: 'UTC' })
    return value.getHours() || value.getMinutes()
      ? formatDate(value, { timeStyle: 'short' })
      : formatDate(value, { dateStyle: 'short' })
  }
  // Categories are the app's own text: TanStack Charts shows them as they are.
  return undefined
}

type ScaleOptions = {
  axis?: false | { ticks?: false | { format?: unknown } }
} | null

/** The definition with Persian digits on every axis that has no tick `format` of its own. */
function withPersianAxes<TDefinition extends object>(
  definition: TDefinition,
): TDefinition {
  if ('chart' in definition && typeof definition.chart === 'function') {
    const build = definition.chart as (context: unknown) => object
    return {
      ...definition,
      chart: (context: unknown) => withPersianAxes(build(context)),
    }
  }
  const { scales } = definition as {
    scales?: Record<string, ScaleOptions | undefined>
  }
  if (!scales) return definition
  return {
    ...definition,
    scales: Object.fromEntries(
      Object.entries(scales).map(([id, scale]) => {
        const axis = scale?.axis
        const ticks = axis === false ? false : axis?.ticks
        if (!scale || ticks === false || ticks?.format) return [id, scale]
        return [
          id,
          {
            ...scale,
            axis: { ...axis, ticks: { ...ticks, format: formatPersianTick } },
          },
        ]
      }),
    ),
  }
}

type ChartProps<
  TDatum = unknown,
  TXValue extends ChartValue = ChartValue,
  TYValue extends ChartValue = ChartValue,
> = TanStackChartProps<TDatum, TXValue, TYValue> & {
  /** Optional series labels, icons, and colours (`--color-<key>`). */
  config?: ChartConfig
  /** Direction for the chart SVG surface. Defaults to `'ltr'` so axes stay left-to-right in RTL apps. */
  dir?: 'ltr' | 'rtl'
  /** Optional stable container id for scoped `--color-<key>` variables. */
  id?: string
  /** Extra classes for the inner `.ts-chart-host` element. */
  chartClassName?: string
}

/**
 * A themed TanStack Charts (`@tanstack/charts`) component for Bonyad. Renders
 * any `defineChart()` definition inside a container wired to Bonyad's light
 * and dark `--chart-1..5`, border, typography, and popover tooltip tokens.
 * Charts stay LTR by default so axes read left-to-right in Persian RTL panels,
 * where numbers and dates on the axes get Persian digits and Jalali dates by
 * themselves (a tick `format` of your own wins).
 *
 * The marks are `barY`, `lineY`, `areaY`… from `@tanstack/charts` (there is no
 * `line` or `bar`). `color: '<field>'` splits the data into series and colours
 * them; `fill` / `stroke` take a CSS colour, never a field name. The examples
 * below: bars, lines with a legend, stacked bars with a tooltip, axis `format`.
 *
 * @example
 * import { useMemo } from 'react'
 * import { barY, defineChart } from '@tanstack/charts'
 * import { scaleBand } from '@tanstack/charts/scales/band'
 * import { scaleLinear } from '@tanstack/charts/scales/linear'
 * import { tooltip } from '@tanstack/charts/tooltip'
 * import { Chart } from '@bonyad/ui/chart'
 *
 * const data = [
 *   { month: 'فروردین', sales: 186 },
 *   { month: 'اردیبهشت', sales: 305 },
 *   { month: 'خرداد', sales: 237 },
 * ]
 *
 * export function SalesChart() {
 *   const definition = useMemo(
 *     () =>
 *       defineChart({
 *         marks: [barY(data, { x: 'month', y: 'sales', radius: 4 })],
 *         scales: {
 *           x: { scale: () => scaleBand<string>().padding(0.25) },
 *           y: { scale: scaleLinear, nice: true, grid: true },
 *         },
 *         tooltip,
 *       }),
 *     [],
 *   )
 *   return <Chart definition={definition} ariaLabel="فروش ماهانه" height={240} />
 * }
 *
 * @example
 * // Lines, one per series: `lineY` with `color: '<field>'`, coloured from the config
 * import { useMemo } from 'react'
 * import { defineChart, lineY } from '@tanstack/charts'
 * import { scaleLinear } from '@tanstack/charts/scales/linear'
 * import { scalePoint } from '@tanstack/charts/scales/point'
 * import {
 *   Chart,
 *   type ChartConfig,
 *   ChartContainer,
 *   ChartLegend,
 * } from '@bonyad/ui/chart'
 *
 * type Visit = { month: string; channel: 'web' | 'app'; visits: number }
 *
 * const config = {
 *   web: { label: 'وب', color: 'var(--chart-1)' },
 *   app: { label: 'اپ', color: 'var(--chart-2)' },
 * } satisfies ChartConfig
 *
 * export function VisitsChart({ rows }: { rows: Visit[] }) {
 *   const definition = useMemo(
 *     () =>
 *       defineChart({
 *         marks: [lineY(rows, { x: 'month', y: 'visits', color: 'channel' })],
 *         scales: {
 *           x: { scale: () => scalePoint<string>().padding(0.2) },
 *           y: { scale: scaleLinear, nice: true, grid: true },
 *         },
 *         color: {
 *           domain: ['web', 'app'],
 *           range: ['var(--color-web)', 'var(--color-app)'],
 *         },
 *       }),
 *     [rows],
 *   )
 *   return (
 *     <ChartContainer config={config}>
 *       <Chart definition={definition} ariaLabel="بازدید ماهانه" height={240} />
 *       <ChartLegend />
 *     </ChartContainer>
 *   )
 * }
 *
 * @example
 * // Stacked bars (one row per bar segment) with a Persian tooltip and a typed axis `format`.
 * // Side by side instead: `layout: group()` from '@tanstack/charts' in `barY`.
 * import { useMemo } from 'react'
 * import { barY, defineChart } from '@tanstack/charts'
 * import { scaleBand } from '@tanstack/charts/scales/band'
 * import { scaleLinear } from '@tanstack/charts/scales/linear'
 * import { tooltip } from '@tanstack/charts/tooltip'
 * import { Chart, ChartTooltipContent } from '@bonyad/ui/chart'
 * import { formatMoney, formatNumber } from '@bonyad/ui/lib/persian'
 *
 * type Sale = { month: string; branch: string; total: number }
 *
 * export function SalesByBranch({ rows }: { rows: Sale[] }) {
 *   const definition = useMemo(
 *     () =>
 *       defineChart({
 *         marks: [barY(rows, { x: 'month', y: 'total', color: 'branch' })],
 *         scales: {
 *           x: { scale: () => scaleBand<string>().padding(0.25) },
 *           y: {
 *             scale: scaleLinear,
 *             grid: true,
 *             axis: {
 *               ticks: {
 *                 format: (value: number) => `${formatNumber(value / 1e6)} م`,
 *               },
 *             },
 *           },
 *         },
 *         color: {
 *           domain: ['تهران', 'شیراز'],
 *           range: ['var(--chart-1)', 'var(--chart-2)'],
 *         },
 *         tooltip,
 *       }),
 *     [rows],
 *   )
 *   return (
 *     <Chart
 *       definition={definition}
 *       ariaLabel="فروش هر شعبه"
 *       height={240}
 *       // The hovered row is `ctx.primaryPoint?.datum`; `ctx.points` are all rows in focus.
 *       renderTooltipBody={(ctx) => {
 *         const row = ctx.primaryPoint?.datum
 *         if (!row) return null
 *         return (
 *           <ChartTooltipContent
 *             dir="rtl"
 *             title={row.month}
 *             rows={[
 *               {
 *                 label: row.branch,
 *                 value: formatMoney(row.total),
 *                 color: ctx.primaryPoint?.color,
 *               },
 *             ]}
 *           />
 *         )
 *       }}
 *     />
 *   )
 * }
 */
function Chart<
  TDatum,
  TXValue extends ChartValue = ChartValue,
  TYValue extends ChartValue = ChartValue,
>({
  config,
  dir = 'ltr',
  id,
  className,
  chartClassName,
  style,
  definition: definitionProp,
  ...props
}: ChartProps<TDatum, TXValue, TYValue>) {
  const existing = React.useContext(ChartContext)
  const persian = useUiLocale() === 'fa'
  const definition = React.useMemo(
    () => (persian ? withPersianAxes(definitionProp) : definitionProp),
    [persian, definitionProp],
  )

  const surface = (
    <div dir={dir} className="w-full">
      <TanStackChart
        className={cn(
          'w-full',
          existing && !config ? className : chartClassName,
        )}
        style={existing && !config ? style : undefined}
        definition={definition}
        {...props}
      />
    </div>
  )

  if (existing && !config) {
    return surface
  }

  return (
    <ChartContainer id={id} config={config} className={className} style={style}>
      {surface}
    </ChartContainer>
  )
}

type ChartLegendProps = React.ComponentProps<'div'> & {
  /** Override the `ChartContainer` config when rendering a standalone legend. */
  config?: ChartConfig
  /** Hide custom icons and always show colour swatches. */
  hideIcon?: boolean
}

/**
 * Renders a responsive legend from `ChartConfig` (passed via `ChartContainer`
 * or directly as `config`).
 */
function ChartLegend({
  className,
  config: configProp,
  hideIcon = false,
  ...props
}: ChartLegendProps) {
  const context = React.useContext(ChartContext)
  const config = configProp ?? context?.config ?? {}
  const entries = Object.entries(config).filter(
    ([, item]) => item.label != null && (item.color ?? item.theme ?? item.icon),
  )

  if (!entries.length) {
    return null
  }

  return (
    <div
      data-slot="chart-legend"
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-3 text-xs text-muted-foreground',
        className,
      )}
      {...props}
    >
      {entries.map(([key, item]) => {
        const Icon = item.icon
        return (
          <div
            key={key}
            className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground"
          >
            {Icon && !hideIcon ? (
              <Icon />
            ) : (
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-[2px]"
                style={{
                  backgroundColor:
                    item.color ?? `var(--color-${key}, var(--chart-1))`,
                }}
              />
            )}
            <span>{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}

type ChartTooltipRow = {
  label: React.ReactNode
  value: React.ReactNode
  color?: string
  active?: boolean
}

type ChartTooltipContentProps = React.ComponentProps<'div'> & {
  /** Optional heading rendered above the rows. */
  title?: React.ReactNode
  /** Rows to render inside the tooltip body. */
  rows: readonly ChartTooltipRow[]
  /** Swatch shape next to each row label. */
  indicator?: 'dot' | 'line' | 'dashed'
  /** Hide colour swatches. */
  hideIndicator?: boolean
}

/**
 * Structured tooltip body for `Chart`'s `renderTooltipBody` prop. Use it when
 * you want custom React markup (e.g. Persian formatting via `formatNumber`)
 * inside TanStack Charts' native tooltip shell.
 */
function ChartTooltipContent({
  title,
  rows,
  indicator = 'dot',
  hideIndicator = false,
  className,
  ...props
}: ChartTooltipContentProps) {
  if (!rows.length && title == null) {
    return null
  }

  return (
    <div
      data-slot="chart-tooltip-content"
      className={cn(
        'grid min-w-40 gap-1.5 rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md',
        className,
      )}
      {...props}
    >
      {title != null && (
        <div className="font-semibold text-foreground">{title}</div>
      )}
      <div className="grid gap-1">
        {rows.map((row, index) => (
          <div
            key={index}
            data-active={row.active ? 'true' : undefined}
            className={cn(
              'flex items-center justify-between gap-4 leading-snug',
              row.active && 'font-semibold text-foreground',
            )}
          >
            <span className="flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
              {!hideIndicator && row.color && (
                <span
                  aria-hidden
                  className={cn(
                    'shrink-0 rounded-[2px]',
                    indicator === 'dot' && 'size-2',
                    indicator === 'line' && 'h-2.5 w-1',
                    indicator === 'dashed' &&
                      'h-2.5 w-0 border-[1.5px] border-dashed bg-transparent',
                  )}
                  style={
                    indicator === 'dashed'
                      ? { borderColor: row.color }
                      : { backgroundColor: row.color }
                  }
                />
              )}
              {row.label}
            </span>
            <span className="font-medium whitespace-nowrap text-foreground tabular-nums">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export {
  Chart,
  ChartContainer,
  ChartLegend,
  ChartStyle,
  ChartTooltipContent,
  chartTheme,
  useChart,
}
export type {
  ChartConfig,
  ChartContainerProps,
  ChartLegendProps,
  ChartProps,
  ChartTooltipBodyRenderContext,
  ChartTooltipContentProps,
  ChartTooltipRow,
}
