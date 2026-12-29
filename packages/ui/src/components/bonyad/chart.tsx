'use client'

import * as React from 'react'
import {
  Chart as TanStackChart,
  type ChartProps as TanStackChartProps,
  type ChartTooltipBodyRenderContext,
} from '@tanstack/charts/react/tooltip'
import type { ChartTheme, ChartValue } from '@tanstack/charts'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import type { Formatters } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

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
 * Wraps a composed chart: Bonyad's palette and tooltip tokens, and `--color-<key>`
 * variables from `config` for the marks and `ChartLegend`.
 *
 * @example
 * <ChartContainer config={chartConfig}>
 *   <Chart definition={definition} ariaLabel="فروش ماهانه" height={240} />
 *   <ChartLegend />
 * </ChartContainer>
 */
const EMPTY_CHART_CONFIG: ChartConfig = {}

const SAFE_CSS_IDENT = /^[A-Za-z0-9_-]+$/
const UNSAFE_CSS_VALUE = /[<>{};]|\/\*|\*\/|[\r\n]|url\s*\(/i

function isSafeCssValue(value: string | undefined): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    !UNSAFE_CSS_VALUE.test(value)
  )
}

function ChartContainer({
  id,
  className,
  children,
  config = EMPTY_CHART_CONFIG,
  style,
  ...props
}: ChartContainerProps) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/[^A-Za-z0-9_-]/g, '')}`
  const contextValue = React.useMemo(() => ({ config }), [config])

  return (
    <ChartContext.Provider value={contextValue}>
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
  if (!SAFE_CSS_IDENT.test(id)) {
    return null
  }

  const colorConfig = Object.entries(config).filter(
    ([key, item]) => SAFE_CSS_IDENT.test(key) && (item.theme ?? item.color),
  )

  if (!colorConfig.length) {
    return null
  }

  const blocks = Object.entries(THEMES)
    .map(([theme, prefix]) => {
      const declarations = colorConfig
        .map(([key, itemConfig]) => {
          const color =
            itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ??
            itemConfig.color
          return isSafeCssValue(color) ? `  --color-${key}: ${color};` : null
        })
        .filter(Boolean)
        .join('\n')
      return declarations
        ? `\n${prefix} [data-chart=${id}] {\n${declarations}\n}\n`
        : null
    })
    .filter(Boolean)

  if (!blocks.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: blocks.join('\n'),
      }}
    />
  )
}

/** Tick labels as the locale writes them: `۲۰٬۰۰۰`, `۱۴۰۵` (four digits stay together), a date, a time. */
function formatTick(
  { formatNumber, formatDate }: Formatters,
  value: ChartValue,
): string | undefined {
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
  channel?: 'x' | 'y'
  side?: 'top' | 'right' | 'bottom' | 'left'
  axis?:
    | false
    | {
        ticks?:
          | false
          | { format?: unknown; values?: readonly unknown[]; padding?: number }
        tickLabels?: false | { fontSize?: unknown; thin?: unknown }
      }
} | null

type SceneNodeLike = {
  kind?: string
  key?: string
  className?: string
  children?: readonly SceneNodeLike[]
}

type RenderResultLike = {
  nodes?: readonly SceneNodeLike[]
  points?: ReadonlyArray<{ markId?: string }>
}

type InitializedMark = {
  channels?: Record<string, { scale?: string; values?: readonly unknown[] }>
  render?: (ctx: unknown) => RenderResultLike
}

type RawMark = {
  initialize: (ctx: { markIndex: number }) => InitializedMark
}

type RawDefinition = {
  marks?: ReadonlyArray<RawMark>
  scales?: Record<string, ScaleOptions | undefined>
}

function isArabicScript(locale: string): boolean {
  try {
    return new Intl.Locale(locale).maximize().script === 'Arab'
  } catch {
    return false
  }
}

function initializeMarks(definition: RawDefinition): InitializedMark[] | null {
  if (!Array.isArray(definition.marks) || !definition.marks.length) return null
  try {
    return definition.marks.map((mark, markIndex) =>
      mark.initialize({ markIndex }),
    )
  } catch {
    return null
  }
}

/** True when a Cartesian chart's marks all have position channels (`x`/`y`) and zero rows. */
function isEmptyCartesianChart(definition: object): boolean {
  try {
    const resolved = (
      'chart' in definition && typeof definition.chart === 'function'
        ? (
            definition.chart as (ctx: {
              width: number
              height: number
            }) => object
          )({ width: 400, height: 240 })
        : definition
    ) as RawDefinition
    const marks = initializeMarks(resolved)
    if (!marks) return false
    return marks.every((mark) => {
      const x = mark.channels?.x
      const y = mark.channels?.y
      if (!x && !y) return false
      return (x?.values?.length ?? 0) === 0 && (y?.values?.length ?? 0) === 0
    })
  } catch {
    return false
  }
}

/** Unique string categories mapped to a scale id across all initialized marks. */
function collectCategories(
  marks: InitializedMark[] | null,
  scaleId: string,
): string[] {
  if (!marks) return []
  const seen = new Set<string>()
  for (const mark of marks) {
    const channel = mark.channels?.x
    if (!channel || (channel.scale ?? 'x') !== scaleId || !channel.values)
      continue
    for (const value of channel.values) {
      if (typeof value === 'string') seen.add(value)
    }
  }
  return [...seen]
}

function hasClassName(className: string | undefined, token: string): boolean {
  return typeof className === 'string' && className.split(/\s+/).includes(token)
}

function collectRadialTextMarkIds(
  nodes: readonly SceneNodeLike[] | undefined,
  ids: Set<string>,
) {
  if (!nodes) return
  for (const node of nodes) {
    if (node.kind !== 'group') continue
    if (
      hasClassName(node.className, 'ts-chart__radial-text') &&
      typeof node.key === 'string'
    ) {
      ids.add(node.key)
      continue
    }
    collectRadialTextMarkIds(node.children, ids)
  }
}

/**
 * Keeps decorative `radialText` labels (such as a donut's centre count and unit) out of
 * TanStack Charts' focus and tooltip point list, so hovering the centre never paints a focus
 * ring or tooltip over the label text.
 */
function stripPolarTextPoints(mark: RawMark): RawMark {
  return {
    ...mark,
    initialize: (ctx) => {
      const initialized = mark.initialize(ctx)
      const originalRender = initialized.render
      if (typeof originalRender !== 'function') return initialized
      return {
        ...initialized,
        render: (renderCtx) => {
          const result = originalRender(renderCtx)
          if (
            !result?.points?.length ||
            !result.nodes?.some(
              (node) =>
                node.kind === 'group' &&
                hasClassName(node.className, 'ts-chart__polar'),
            )
          ) {
            return result
          }
          const textMarkIds = new Set<string>()
          collectRadialTextMarkIds(result.nodes, textMarkIds)
          if (!textMarkIds.size) return result
          const points = result.points.filter(
            (point) => !point.markId || !textMarkIds.has(point.markId),
          )
          return { ...result, points }
        },
      }
    },
  }
}

/**
 * Enhances a chart definition with:
 * - Non-interactive polar `radialText` labels (no focus ring or tooltip over donut centre text)
 * - Locale-formatted axis ticks (outside English)
 * - Readable axis label font sizes (13px for Arabic script, 11px elsewhere; never 10px)
 * - Even every-nth thinning for crowded categorical X axes (e.g. 12 months)
 * - Extra spacing between the last X label and a right-hand secondary Y axis's zero tick
 */
function enhanceResolvedDefinition(
  definition: RawDefinition,
  formatters: Formatters,
  locale: string,
  width: number | undefined,
): RawDefinition {
  const enhancedMarks = Array.isArray(definition.marks)
    ? definition.marks.map(stripPolarTextPoints)
    : definition.marks
  const { scales } = definition
  if (!scales) {
    return enhancedMarks === definition.marks
      ? definition
      : { ...definition, marks: enhancedMarks }
  }

  const axisFontSize = isArabicScript(locale) ? 13 : 11
  const localizeTicks = !/^en\b/.test(locale)
  const hasRightYAxis = Object.entries(scales).some(
    ([id, scale]) =>
      scale != null &&
      scale.axis !== false &&
      (scale.channel === 'y' || id !== 'x') &&
      scale.side === 'right',
  )
  const marks = width !== undefined ? initializeMarks(definition) : null

  return {
    ...definition,
    ...(enhancedMarks !== definition.marks ? { marks: enhancedMarks } : {}),
    scales: Object.fromEntries(
      Object.entries(scales).map(([id, scale]) => {
        if (!scale || scale.axis === false) return [id, scale]
        const axis = scale.axis
        const ticks = axis?.ticks
        const tickLabels = axis?.tickLabels
        const isX =
          scale.channel === 'x' || (scale.channel === undefined && id === 'x')
        const isBottomX = isX && (scale.side ?? 'bottom') === 'bottom'
        const isRightY = !isX && scale.side === 'right'

        let nextTicks = ticks
        let nextTickLabels = tickLabels

        if (ticks !== false) {
          const tickPatch: Record<string, unknown> = {}
          if (localizeTicks && !ticks?.format) {
            tickPatch.format = (value: ChartValue) =>
              formatTick(formatters, value)
          }
          if (hasRightYAxis && isBottomX && ticks?.padding === undefined) {
            tickPatch.padding = 10
          } else if (isRightY && ticks?.padding === undefined) {
            tickPatch.padding = 12
          }

          // Keep every nth label evenly on crowded categorical X axes instead of TanStack's
          // uneven binary-subdivision thinning (also when the caller supplied `ticks.values`).
          if (
            isX &&
            width !== undefined &&
            tickLabels !== false &&
            tickLabels?.thin !== false
          ) {
            const rawValues =
              Array.isArray(ticks?.values) && ticks.values.length
                ? ticks.values
                : collectCategories(marks, id)
            if (rawValues.length >= 6) {
              const fmt =
                typeof ticks?.format === 'function'
                  ? (ticks.format as (v: unknown) => unknown)
                  : undefined
              const labels = rawValues.map((v) =>
                String(fmt ? (fmt(v) ?? v) : v),
              )
              const maxLen = Math.max(...labels.map((s) => s.length))
              const slotPx = Math.max(36, maxLen * axisFontSize * 0.52 + 12)
              const plotWidth = Math.max(120, width - (hasRightYAxis ? 95 : 50))
              const maxLabels = Math.max(2, Math.floor(plotWidth / slotPx))
              if (rawValues.length > maxLabels) {
                const step = Math.ceil(rawValues.length / maxLabels)
                // Anchor the latest label and step backwards evenly.
                tickPatch.values = rawValues.filter(
                  (_, index) => (rawValues.length - 1 - index) % step === 0,
                )
                nextTickLabels = {
                  ...nextTickLabels,
                  thin: false,
                }
              }
            }
          }

          if (Object.keys(tickPatch).length) {
            nextTicks = { ...ticks, ...tickPatch }
          }
        }

        if (
          nextTickLabels !== false &&
          nextTickLabels?.fontSize === undefined
        ) {
          nextTickLabels = { ...nextTickLabels, fontSize: axisFontSize }
        }

        return [
          id,
          {
            ...scale,
            axis: {
              ...axis,
              ...(nextTicks !== ticks ? { ticks: nextTicks } : {}),
              ...(nextTickLabels !== tickLabels
                ? { tickLabels: nextTickLabels }
                : {}),
            },
          },
        ]
      }),
    ),
  }
}

/** The definition with locale tick labels, readable axis sizes, even category thinning and dual-axis spacing. */
function withLocaleAxes<TDefinition extends object>(
  definition: TDefinition,
  formatters: Formatters,
  locale: string,
): TDefinition {
  if ('chart' in definition && typeof definition.chart === 'function') {
    const build = definition.chart as (context: {
      width?: number
    }) => RawDefinition
    return {
      ...definition,
      chart: (context: { width?: number }) =>
        enhanceResolvedDefinition(
          build(context),
          formatters,
          locale,
          context?.width,
        ),
    } as TDefinition
  }
  const {
    marks: _marks,
    scales: _scales,
    ...topLevel
  } = definition as RawDefinition & Record<string, unknown>
  return {
    ...topLevel,
    chart: (context: { width?: number }) =>
      enhanceResolvedDefinition(
        definition as RawDefinition,
        formatters,
        locale,
        context?.width,
      ),
  } as TDefinition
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
 * Charts stay LTR by default so axes read left to right in every app. Numbers
 * and dates on the axes follow `LocaleProvider` (Persian digits and Jalali dates
 * in `fa-IR`); a tick `format` of your own wins.
 *
 * There is nothing to install: this file also exports the parts of TanStack Charts that a panel's
 * charts need. `defineChart` and `tooltip`; the marks `barY`, `barX`, `lineY`, `areaY`, `dot`,
 * `cell` (a heatmap), and `polar` with `pie`, `radialArc` and `radialText` (a donut); the layouts `group` and
 * `stack`; the scales `scaleBand`, `scalePoint`, `scaleLinear`, `scaleUtc`. Only for another one,
 * `pnpm add @tanstack/charts` and import it from there.
 *
 * There is no `line` or `bar` mark. `color: '<field>'` splits the data into series and colours
 * them; `fill` / `stroke` take a CSS colour, never a field name. The examples
 * below: stacked bars with a tooltip and an axis `format`, lines with a legend.
 *
 * @example
 * // Stacked bars (one row per bar segment) with a Persian tooltip and a typed axis `format`.
 * // Side by side: `layout: group()` in `barY`. One series: no `color`.
 * import { useMemo } from 'react'
 * import {
 *   barY,
 *   Chart,
 *   ChartTooltipContent,
 *   defineChart,
 *   scaleBand,
 *   scaleLinear,
 *   tooltip,
 * } from '@bonyad/ui/chart'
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
 *
 * @example
 * // Lines, one per series: `lineY` with `color: '<field>'`, coloured from the config
 * import { useMemo } from 'react'
 * import {
 *   Chart,
 *   type ChartConfig,
 *   ChartContainer,
 *   ChartLegend,
 *   defineChart,
 *   lineY,
 *   scaleLinear,
 *   scalePoint,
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
  const locale = useLocale()
  const strings = useUiStrings()
  const empty = React.useMemo(
    () => isEmptyCartesianChart(definitionProp),
    [definitionProp],
  )
  const definition = React.useMemo(
    () => withLocaleAxes(definitionProp, locale, locale.locale),
    [locale, definitionProp],
  )

  const surface = empty ? (
    <section
      aria-label={props.ariaLabel}
      data-slot="chart-empty"
      style={{
        height: typeof props.height === 'number' ? props.height : 240,
      }}
      className={cn(
        'flex w-full items-center justify-center rounded-md border border-dashed border-border/70 text-sm text-muted-foreground',
        existing && !config ? className : chartClassName,
      )}
    >
      {strings['No results']}
    </section>
  ) : (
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
        'flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-3 text-xs text-muted-foreground',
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
 * Tooltip body for `Chart`'s `renderTooltipBody`: your own labels and Persian formatting.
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

// What a panel's charts are made of, so an app needs no second package for them. Each is dropped
// from a bundle that doesn't use it.
export {
  areaY,
  barX,
  barY,
  cell,
  defineChart,
  dot,
  group,
  lineY,
  stack,
} from '@tanstack/charts'
export { pie, polar, radialArc, radialText } from '@tanstack/charts/polar'
export { scaleBand } from '@tanstack/charts/scales/band'
export { scaleLinear } from '@tanstack/charts/scales/linear'
export { scalePoint } from '@tanstack/charts/scales/point'
export { scaleUtc } from '@tanstack/charts/scales/time'
export { tooltip } from '@tanstack/charts/tooltip'
