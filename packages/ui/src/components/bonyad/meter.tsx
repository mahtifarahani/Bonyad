'use client'

import {
  MeterIndicator as MeterIndicatorPrimitive,
  MeterLabel as MeterLabelPrimitive,
  Meter as MeterRoot,
  MeterTrack as MeterTrackPrimitive,
  MeterValue as MeterValuePrimitive,
} from '@ui-sdk/react/meter'
import * as React from 'react'
import { cn, tv, type VariantProps } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'

type MeterColor = 'primary' | 'success' | 'warning' | 'info' | 'destructive'
type MeterLevel = 'optimum' | 'suboptimal' | 'critical'

const MeterContext = React.createContext<{
  color: MeterColor
  level: MeterLevel | undefined
}>({
  color: 'primary',
  level: undefined,
})

function resolveMeterLevel({
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
}: {
  value: number
  min?: number
  max?: number
  low?: number
  high?: number
  optimum?: number
}): MeterLevel | undefined {
  if (low === undefined && high === undefined) return undefined
  const lo = low ?? min
  const hi = high ?? max
  const opt = optimum ?? (min + max) / 2

  if (opt < lo) {
    if (value <= lo) return 'optimum'
    if (value <= hi) return 'suboptimal'
    return 'critical'
  }
  if (opt > hi) {
    if (value >= hi) return 'optimum'
    if (value >= lo) return 'suboptimal'
    return 'critical'
  }
  return value >= lo && value <= hi ? 'optimum' : 'suboptimal'
}

const LEVEL_COLOR: Record<MeterLevel, MeterColor> = {
  optimum: 'success',
  suboptimal: 'warning',
  critical: 'destructive',
}

type MeterProps = Omit<React.ComponentProps<typeof MeterRoot>, 'children'> & {
  children?: React.ReactNode
  /** Lower threshold of the range (like HTML `<meter low>`). */
  low?: number
  /** Upper threshold of the range (like HTML `<meter high>`). */
  high?: number
  /** Ideal value in the range (like HTML `<meter optimum>`). Sets threshold colour meaning. */
  optimum?: number
  /** Explicit indicator colour by meaning; overrides the `low` / `high` / `optimum` colour. */
  color?: MeterColor
}

/**
 * Displays a scalar measurement within a known range — such as stock level, disk usage, or an
 * account quota — styled as a sibling of `Progress`.
 *
 * Use `Meter` for a gauge or capacity reading, **not** `Progress` (which is for a task advancing
 * toward completion, like an upload or import). Pass `low`, `high`, and `optimum` to colour the
 * indicator by meaning (`success`, `warning`, `destructive`).
 *
 * @example
 * // Storage quota (not Progress: measures used capacity, not a running task)
 * <Meter value={88} low={60} high={85} optimum={0}>
 *   <MeterLabel>Storage used</MeterLabel>
 *   <MeterValue />
 * </Meter>
 *
 * @example
 * // Remaining stock (higher is better)
 * <Meter value={12} max={100} low={20} high={60} optimum={100}>
 *   <MeterLabel>Warehouse stock</MeterLabel>
 *   <MeterValue />
 * </Meter>
 */
function Meter({
  className,
  children,
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  color,
  locale,
  ...props
}: MeterProps) {
  const { locale: appLocale } = useLocale()
  const level = resolveMeterLevel({ value, min, max, low, high, optimum })
  const resolvedColor: MeterColor =
    color ?? (level ? LEVEL_COLOR[level] : 'primary')

  const hasTrack = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === MeterTrack,
  )
  const contextValue = React.useMemo(
    () => ({ color: resolvedColor, level }),
    [resolvedColor, level],
  )

  return (
    <MeterContext value={contextValue}>
      <MeterRoot
        value={value}
        min={min}
        max={max}
        locale={locale ?? appLocale}
        data-slot="meter"
        data-level={level}
        className={
          typeof className === 'function'
            ? (state) => cn('flex flex-wrap gap-3', className(state))
            : cn('flex flex-wrap gap-3', className)
        }
        {...props}
      >
        {children}
        {!hasTrack && (
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        )}
      </MeterRoot>
    </MeterContext>
  )
}

type MeterTrackProps = React.ComponentProps<typeof MeterTrackPrimitive>

/**
 * The horizontal rail that `MeterIndicator` fills. Rendered automatically by `Meter` unless
 * composed explicitly.
 *
 * @example
 * <MeterTrack>
 *   <MeterIndicator />
 * </MeterTrack>
 */
function MeterTrack({ className, ...props }: MeterTrackProps) {
  return (
    <MeterTrackPrimitive
      data-slot="meter-track"
      className={
        typeof className === 'function'
          ? (state) =>
              cn(
                'relative flex h-2 w-full items-center overflow-x-hidden rounded-full bg-foreground/8',
                className(state),
              )
          : cn(
              'relative flex h-2 w-full items-center overflow-x-hidden rounded-full bg-foreground/8',
              className,
            )
      }
      {...props}
    />
  )
}

const meterIndicatorVariants = tv({
  base: 'h-full rounded-full transition-all',
  variants: {
    color: {
      primary: 'bg-primary',
      success: 'bg-success',
      warning: 'bg-warning',
      info: 'bg-info',
      destructive: 'bg-destructive',
    },
  },
  defaultVariants: {
    color: 'primary',
  },
})

type MeterIndicatorProps = React.ComponentProps<
  typeof MeterIndicatorPrimitive
> &
  VariantProps<typeof meterIndicatorVariants>

/**
 * The filled bar inside `MeterTrack`. Inherits its semantic colour from `Meter`'s `low` / `high`
 * / `optimum` thresholds or `color` prop.
 *
 * @example
 * <MeterIndicator color="warning" />
 */
function MeterIndicator({ className, color, ...props }: MeterIndicatorProps) {
  const ctx = React.use(MeterContext)
  const resolvedColor = color ?? ctx.color
  return (
    <MeterIndicatorPrimitive
      data-slot="meter-indicator"
      data-level={ctx.level}
      className={
        typeof className === 'function'
          ? (state) =>
              meterIndicatorVariants({
                color: resolvedColor,
                className: className(state),
              })
          : meterIndicatorVariants({ color: resolvedColor, className })
      }
      {...props}
    />
  )
}

type MeterLabelProps = React.ComponentProps<typeof MeterLabelPrimitive>

/**
 * Visible label that names the `Meter`.
 *
 * @example
 * <MeterLabel>API quota</MeterLabel>
 */
function MeterLabel({ className, ...props }: MeterLabelProps) {
  return (
    <MeterLabelPrimitive
      data-slot="meter-label"
      className={
        typeof className === 'function'
          ? (state) => cn('text-sm font-medium', className(state))
          : cn('text-sm font-medium', className)
      }
      {...props}
    />
  )
}

type MeterValueProps = React.ComponentProps<typeof MeterValuePrimitive>

/**
 * Displays the formatted reading of a `Meter` in the active locale. Pass children to override the
 * visible text.
 *
 * @example
 * <MeterValue />
 */
function MeterValue({ className, ...props }: MeterValueProps) {
  return (
    <MeterValuePrimitive
      data-slot="meter-value"
      className={
        typeof className === 'function'
          ? (state) =>
              cn(
                'ms-auto text-sm text-muted-foreground tabular-nums',
                className(state),
              )
          : cn('ms-auto text-sm text-muted-foreground tabular-nums', className)
      }
      {...props}
    />
  )
}

export {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  meterIndicatorVariants,
}
export type {
  MeterColor,
  MeterIndicatorProps,
  MeterLabelProps,
  MeterLevel,
  MeterProps,
  MeterTrackProps,
  MeterValueProps,
}
