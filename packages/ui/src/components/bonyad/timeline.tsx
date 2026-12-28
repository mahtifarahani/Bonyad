'use client'

import * as TimelinePrimitive from '@ui-sdk/react/timeline'
import * as React from 'react'
import { cn, tv, type VariantProps } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'

function mergeClassName<S>(
  base: string,
  className?: string | ((state: S) => string | undefined),
): string | ((state: S) => string | undefined) {
  return typeof className === 'function'
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

type TimelineProps = React.ComponentProps<typeof TimelinePrimitive.Timeline>

/**
 * A chronological list of dated events (order history, activity feed, release milestones) with
 * keyboard navigation between items. Set `status="current"` on the latest or active event, and
 * `orientation="horizontal"` for a horizontal roadmap.
 *
 * @example
 * <Timeline aria-label="Order history">
 *   <TimelineItem status="complete">
 *     <TimelineMarker color="success" />
 *     <TimelineConnector />
 *     <TimelineTitle>Order placed</TimelineTitle>
 *     <TimelineTime dateTime="2026-12-01" />
 *     <TimelineDescription>Payment confirmed.</TimelineDescription>
 *   </TimelineItem>
 *   <TimelineItem status="current">
 *     <TimelineMarker color="info" />
 *     <TimelineConnector />
 *     <TimelineTitle>Out for delivery</TimelineTitle>
 *     <TimelineTime dateTime="2026-12-02" />
 *   </TimelineItem>
 * </Timeline>
 */
function Timeline({ className, ...props }: TimelineProps) {
  return (
    <TimelinePrimitive.Timeline
      className={mergeClassName(
        'group/timeline flex w-full flex-col data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:[scrollbar-width:none] data-[orientation=horizontal]:[&::-webkit-scrollbar]:hidden',
        className,
      )}
      {...props}
    />
  )
}

type TimelineItemProps = React.ComponentProps<
  typeof TimelinePrimitive.TimelineItem
>

/**
 * One event in a `Timeline`. Pass `status="complete" | "current" | "upcoming"` to mark progress;
 * `"current"` sets `aria-current="step"` and receives the initial tab stop.
 *
 * @example
 * <TimelineItem status="current">
 *   <TimelineMarker color="info" />
 *   <TimelineConnector />
 *   <TimelineTitle>In transit</TimelineTitle>
 * </TimelineItem>
 */
function TimelineItem({ className, ...props }: TimelineItemProps) {
  return (
    <TimelinePrimitive.TimelineItem
      className={mergeClassName(
        'group/timeline-item relative grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-3 rounded-md pb-6 outline-none last:pb-0 focus-visible:ring-3 focus-visible:ring-ring/35 data-[last]:pb-0 data-[orientation=horizontal]:flex data-[orientation=horizontal]:min-w-36 data-[orientation=horizontal]:flex-1 data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:items-start data-[orientation=horizontal]:gap-1.5 data-[orientation=horizontal]:pe-4 data-[orientation=horizontal]:pb-0 data-[orientation=horizontal]:last:pe-0',
        className,
      )}
      {...props}
    />
  )
}

const timelineMarkerVariants = tv({
  base: 'relative z-10 col-start-1 row-start-1 flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors [&_svg]:size-3.5',
  variants: {
    color: {
      default:
        'border-border bg-card text-muted-foreground data-[complete]:border-primary/40 data-[complete]:bg-primary/10 data-[complete]:text-primary data-[current]:border-primary data-[current]:bg-primary data-[current]:text-primary-foreground data-[current]:ring-4 data-[current]:ring-primary/15',
      primary:
        'tone-primary border-tone-soft/60 bg-tint-tone-soft/16 text-tone-text data-[current]:border-tone data-[current]:bg-tone data-[current]:text-tone-foreground data-[current]:ring-4 data-[current]:ring-tone-soft/30',
      success:
        'tone-success border-tone-soft/60 bg-tint-tone-soft/16 text-tone-text data-[current]:border-tone data-[current]:bg-tone data-[current]:text-tone-foreground data-[current]:ring-4 data-[current]:ring-tone-soft/30',
      warning:
        'tone-warning border-tone-soft/60 bg-tint-tone-soft/16 text-tone-text data-[current]:border-tone data-[current]:bg-tone data-[current]:text-tone-foreground data-[current]:ring-4 data-[current]:ring-tone-soft/30',
      info: 'tone-info border-tone-soft/60 bg-tint-tone-soft/16 text-tone-text data-[current]:border-tone data-[current]:bg-tone data-[current]:text-tone-foreground data-[current]:ring-4 data-[current]:ring-tone-soft/30',
      destructive:
        'tone-destructive border-tone-soft/60 bg-tint-tone-soft/16 text-tone-text data-[current]:border-tone data-[current]:bg-tone data-[current]:text-tone-foreground data-[current]:ring-4 data-[current]:ring-tone-soft/30',
    },
  },
  defaultVariants: {
    color: 'default',
  },
})

type TimelineMarkerProps = React.ComponentProps<
  typeof TimelinePrimitive.TimelineMarker
> &
  VariantProps<typeof timelineMarkerVariants>

/**
 * The dot or icon marking an event on the timeline. Renders a status dot when empty, or centers
 * any icon passed as children. Choose `color` by meaning (`success`, `warning`, `info`,
 * `destructive`).
 *
 * @example
 * <TimelineMarker color="success">
 *   <IconCheck aria-hidden="true" />
 * </TimelineMarker>
 */
function TimelineMarker({
  className,
  color = 'default',
  children,
  ...props
}: TimelineMarkerProps) {
  return (
    <TimelinePrimitive.TimelineMarker
      className={
        typeof className === 'function'
          ? (state) =>
              timelineMarkerVariants({ color, className: className(state) })
          : timelineMarkerVariants({ color, className })
      }
      {...props}
    >
      {children ?? (
        <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      )}
    </TimelinePrimitive.TimelineMarker>
  )
}

type TimelineConnectorProps = React.ComponentProps<
  typeof TimelinePrimitive.TimelineConnector
>

/**
 * The line connecting one event's marker to the next. Automatically hidden on the last item.
 *
 * @example
 * <TimelineConnector />
 */
function TimelineConnector({ className, ...props }: TimelineConnectorProps) {
  return (
    <TimelinePrimitive.TimelineConnector
      className={mergeClassName(
        'pointer-events-none absolute top-7 bottom-0 start-[calc(0.875rem-1px)] w-0.5 bg-border transition-colors group-last/timeline-item:hidden group-data-[last]/timeline-item:hidden data-[complete]:bg-primary/40 data-[orientation=horizontal]:top-[0.8125rem] data-[orientation=horizontal]:bottom-auto data-[orientation=horizontal]:start-7 data-[orientation=horizontal]:end-0 data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-auto',
        className,
      )}
      {...props}
    />
  )
}

type TimelineTitleProps = React.ComponentProps<
  typeof TimelinePrimitive.TimelineTitle
>

/**
 * The heading or summary of an event. Names its `TimelineItem` for screen readers.
 *
 * @example
 * <TimelineTitle>Order shipped</TimelineTitle>
 */
function TimelineTitle({ className, ...props }: TimelineTitleProps) {
  return (
    <TimelinePrimitive.TimelineTitle
      className={mergeClassName(
        'col-start-2 row-start-1 pt-0.5 text-sm font-medium text-foreground data-[upcoming]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

type TimelineTimeProps = React.ComponentProps<
  typeof TimelinePrimitive.TimelineTime
> & {
  /** Formatting options passed to `useLocale().formatDate` when `children` is omitted. */
  formatOptions?: Intl.DateTimeFormatOptions
}

/**
 * The timestamp of an event, rendered as `<time>`. When `children` is omitted and `dateTime` is
 * given, formats `dateTime` through `useLocale().formatDate`.
 *
 * @example
 * <TimelineTime dateTime="2026-12-01" />
 */
function TimelineTime({
  className,
  dateTime,
  formatOptions,
  children,
  ...props
}: TimelineTimeProps) {
  const { formatDate } = useLocale()
  const content =
    children !== undefined
      ? children
      : dateTime
        ? formatDate(dateTime, formatOptions)
        : null

  return (
    <TimelinePrimitive.TimelineTime
      dateTime={dateTime}
      className={mergeClassName(
        'col-start-2 text-xs text-muted-foreground tabular-nums',
        className,
      )}
      {...props}
    >
      {content}
    </TimelinePrimitive.TimelineTime>
  )
}

type TimelineDescriptionProps = React.ComponentProps<
  typeof TimelinePrimitive.TimelineDescription
>

/**
 * Optional details for an event. Describes its `TimelineItem` for screen readers.
 *
 * @example
 * <TimelineDescription>Delivered to reception desk.</TimelineDescription>
 */
function TimelineDescription({
  className,
  ...props
}: TimelineDescriptionProps) {
  return (
    <TimelinePrimitive.TimelineDescription
      className={mergeClassName(
        'col-start-2 mt-1 text-sm text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Creates a controller to focus a `TimelineItem` by its `value` imperatively.
 *
 * @example
 * const [controller] = React.useState(() => createTimelineController())
 * <Timeline controller={controller}>…</Timeline>
 */
const createTimelineController = TimelinePrimitive.createTimelineController

export {
  createTimelineController,
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
}
export type {
  TimelineConnectorProps,
  TimelineDescriptionProps,
  TimelineItemProps,
  TimelineMarkerProps,
  TimelineProps,
  TimelineTimeProps,
  TimelineTitleProps,
}
