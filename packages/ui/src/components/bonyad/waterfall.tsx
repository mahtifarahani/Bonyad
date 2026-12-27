'use client'

import { IconChevronRight } from '@tabler/icons-react'
import * as WaterfallPrimitive from '@ui-sdk/react/waterfall'
import type { WaterfallData, WaterfallDataItem } from '@ui-sdk/react/waterfall'
import * as React from 'react'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { Truncate } from '@/components/bonyad/truncate'
import { useUiStrings } from '@/lib/ui-strings'

/** Whether any span has children, so the names leave room for the arrow. */
const NestedContext = React.createContext(false)

type WaterfallProps = WaterfallPrimitive.WaterfallProps

/**
 * A trace: requests, or the steps of a job, as bars on one time axis. A span with `children` opens to
 * show what it started. Every span has a `start` and a `duration` in milliseconds.
 *
 * Pass all the spans as `items` and a `WaterfallRow` for each: the rows are flat, and the ones inside
 * a closed span hide themselves. Without children it renders a name and a bar per span. It is a
 * treegrid with one tab stop: Up and Down move between the rows, and the arrows along the line open a
 * span and walk its cells. `value` is the selected span.
 *
 * The columns are a grid: a name and the time by default, `grid-cols-*` for more. Times are written in
 * the app's language, or as `format` says (`Intl.NumberFormat` options of a number of milliseconds).
 *
 * **Time runs in the reading direction**: from the names, on the right in RTL, as the arrow keys and
 * the indents do. For an axis from left to right in an RTL page, put `dir="ltr"` on it.
 *
 * @example
 * <Waterfall aria-label="Requests" items={requests}>
 *   <WaterfallHeaderRow>
 *     <WaterfallColumnHeader>Request</WaterfallColumnHeader>
 *     <WaterfallColumnHeader aria-label="Time"><WaterfallAxis /></WaterfallColumnHeader>
 *   </WaterfallHeaderRow>
 *   {requests.map(({ value, label }) => (
 *     <WaterfallRow key={value} value={value}>
 *       <WaterfallRowHeader>{label}</WaterfallRowHeader>
 *       <WaterfallBar />
 *     </WaterfallRow>
 *   ))}
 * </Waterfall>
 *
 * @example
 * // One more column, and nested spans that open
 * <Waterfall
 *   aria-label="Checkout"
 *   items={trace}
 *   className="grid-cols-[12rem_auto_minmax(0,1fr)]"
 *   expanded={expanded}
 *   onExpandedChange={setExpanded}
 * >
 *   {visibleWaterfallRows(trace, expanded).map(({ item }) => (
 *     <WaterfallRow key={item.value} value={item.value}>
 *       <WaterfallRowHeader>{item.label}</WaterfallRowHeader>
 *       <WaterfallCell>{formatNumber(item.duration)}</WaterfallCell>
 *       <WaterfallBar />
 *     </WaterfallRow>
 *   ))}
 * </Waterfall>
 */
function Waterfall({
  className,
  items,
  children,
  ...props
}: Omit<WaterfallProps, 'children'> & { children?: React.ReactNode }) {
  const { locale } = useLocale()
  const strings = useUiStrings()
  return (
    <NestedContext value={items.some((item) => item.children)}>
      <WaterfallPrimitive.Waterfall
        items={items}
        locale={locale}
        getBarLabel={(_item, { start, duration }) =>
          strings['Starts at {start}, lasts {duration}']
            .replace('{start}', start)
            .replace('{duration}', duration)
        }
        className={cn(
          // `clip`: the lines of the ticks and marks end with the last row, and a header can stick to
          // a scrolling box around it.
          'grid w-full grid-cols-[minmax(8rem,min(50%,14rem))_minmax(0,1fr)] overflow-clip rounded-lg border bg-card text-sm text-card-foreground',
          className,
        )}
        {...props}
      >
        {children ??
          allSpans(items).map(({ value, label }) => (
            <WaterfallRow key={value} value={value}>
              <WaterfallRowHeader>{label}</WaterfallRowHeader>
              <WaterfallBar />
            </WaterfallRow>
          ))}
      </WaterfallPrimitive.Waterfall>
    </NestedContext>
  )
}

const allSpans = (items: WaterfallData): WaterfallDataItem[] =>
  items.flatMap((item) => [item, ...allSpans(item.children ?? [])])

/**
 * The row of column headers.
 *
 * @example
 * <WaterfallHeaderRow>
 *   <WaterfallColumnHeader>Request</WaterfallColumnHeader>
 *   <WaterfallColumnHeader aria-label="Time"><WaterfallAxis /></WaterfallColumnHeader>
 * </WaterfallHeaderRow>
 */
function WaterfallHeaderRow({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallPrimitive.WaterfallHeaderRow>) {
  return (
    <WaterfallPrimitive.WaterfallHeaderRow
      className={cn(
        'sticky top-0 z-1 col-span-full grid grid-cols-subgrid border-b bg-card text-xs font-medium text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

/**
 * A column's header. The one over the bars holds the `WaterfallAxis` and the marks, and needs an
 * `aria-label`.
 *
 * @example
 * <WaterfallColumnHeader>Status</WaterfallColumnHeader>
 */
function WaterfallColumnHeader({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallPrimitive.WaterfallColumnHeader>) {
  return (
    <WaterfallPrimitive.WaterfallColumnHeader
      className={cn(
        'relative flex min-w-0 items-center px-3 py-2 text-start has-data-[slot=waterfall-axis]:me-3 has-data-[slot=waterfall-axis]:items-start has-data-[slot=waterfall-axis]:p-0 has-data-[slot=waterfall-mark]:min-h-14',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The ruler over the bars: round times, `maxTicks` of them at most, each with a line down the rows.
 * On a narrow axis the labels that would touch the next one hide. Screen readers skip it and hear the
 * times of each bar.
 *
 * @example
 * <WaterfallAxis maxTicks={4} />
 */
function WaterfallAxis({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof WaterfallPrimitive.WaterfallAxis>,
  'children'
>) {
  return (
    <WaterfallPrimitive.WaterfallAxis
      className={cn('relative h-8 w-full', className)}
      {...props}
    >
      {({ ticks }) =>
        ticks.map(({ time, label, position }, index) => (
          <WaterfallPrimitive.WaterfallTick
            key={time}
            time={time}
            className="absolute inset-y-0 start-(--waterfall-tick) font-normal whitespace-nowrap tabular-nums before:absolute before:start-0 before:top-0 before:h-[9999px] before:w-px before:bg-foreground/10"
            style={{
              width: `${(ticks[index + 1]?.position ?? 100) - position}%`,
            }}
          >
            {/* A label with no room before the next tick wraps below the strut, out of sight. */}
            <span
              className={cn(
                'flex h-full flex-wrap',
                index > 0 && 'overflow-hidden',
              )}
            >
              {index > 0 && <span className="h-full w-px" />}
              <span className="flex h-full items-center ps-1.5">{label}</span>
            </span>
          </WaterfallPrimitive.WaterfallTick>
        ))
      }
    </WaterfallPrimitive.WaterfallAxis>
  )
}

/**
 * A moment across every row, such as a deploy or a timeout. Put it next to the `WaterfallAxis`.
 *
 * @example
 * <WaterfallColumnHeader aria-label="Time">
 *   <WaterfallAxis />
 *   <WaterfallMark time={620}>Page ready</WaterfallMark>
 * </WaterfallColumnHeader>
 */
function WaterfallMark({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof WaterfallPrimitive.WaterfallMark>,
  'children'
> & { children?: React.ReactNode }) {
  return (
    <WaterfallPrimitive.WaterfallMark
      className={cn(
        'absolute start-(--waterfall-mark) top-7 h-6 text-info before:absolute before:start-0 before:top-0 before:h-[9999px] before:w-px before:bg-info data-outside:hidden',
        className,
      )}
      {...props}
    >
      {({ position }) => (
        <span
          className={cn(
            'absolute flex h-6 items-center px-1.5 whitespace-nowrap',
            // Past the middle the text stands before its line, inside the axis.
            position > 50 ? 'end-0' : 'start-0',
          )}
        >
          {children}
        </span>
      )}
    </WaterfallPrimitive.WaterfallMark>
  )
}

/**
 * The row of the span with this `value`. It holds a `WaterfallRowHeader`, any `WaterfallCell`s, and a
 * `WaterfallBar`.
 *
 * @example
 * <WaterfallRow value="auth">
 *   <WaterfallRowHeader>auth.verify</WaterfallRowHeader>
 *   <WaterfallBar />
 * </WaterfallRow>
 */
function WaterfallRow({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallPrimitive.WaterfallRow>) {
  return (
    <WaterfallPrimitive.WaterfallRow
      className={cn(
        'col-span-full grid min-h-8 cursor-pointer grid-cols-subgrid items-stretch outline-none hover:bg-accent/60 focus-visible:inset-ring-2 focus-visible:inset-ring-ring data-[selected]:bg-accent max-md:min-h-11',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The span's name, after the arrow that opens it. A long name is cut; make its column wider with
 * `grid-cols-*` on `Waterfall`.
 *
 * @example
 * <WaterfallRowHeader>GET /orders</WaterfallRowHeader>
 */
function WaterfallRowHeader({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof WaterfallPrimitive.WaterfallRowHeader>,
  'children'
> & { children?: React.ReactNode }) {
  const nested = React.use(NestedContext)
  return (
    <WaterfallPrimitive.WaterfallRowHeader
      className={cn(
        cell,
        'gap-1.5 ps-[calc((var(--waterfall-level)-1)*1rem+0.75rem)] data-[selected]:font-medium',
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {state.branch ? (
            <WaterfallPrimitive.WaterfallIndicator className="relative flex size-4 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 max-md:after:-inset-3.5">
              <IconChevronRight
                className={cn(
                  'size-4 transition-transform duration-200 ease-out motion-reduce:transition-none',
                  state.expanded ? 'rotate-90' : 'rtl:rotate-180',
                )}
              />
            </WaterfallPrimitive.WaterfallIndicator>
          ) : (
            nested && <span aria-hidden="true" className="size-4 shrink-0" />
          )}
          {/* A path such as `/orders` reads from left to right in an RTL page too. */}
          <Truncate render={<span dir="auto" />}>{children}</Truncate>
        </>
      )}
    </WaterfallPrimitive.WaterfallRowHeader>
  )
}

const cell =
  'flex min-w-0 items-center px-3 py-1 text-start outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring'

/**
 * Any other cell of a row: a status, a size, the duration as a text.
 *
 * @example
 * <WaterfallCell>{formatNumber(span.duration, { style: 'unit', unit: 'millisecond' })}</WaterfallCell>
 */
function WaterfallCell({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallPrimitive.WaterfallCell>) {
  return (
    <WaterfallPrimitive.WaterfallCell
      className={cn(
        cell,
        'whitespace-nowrap text-muted-foreground tabular-nums',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The span's bar. Screen readers hear when it starts and how long it lasts; `getBarLabel` on
 * `Waterfall` says more. Colour one by its meaning with `before:bg-*`, and say the same in a cell.
 *
 * @example
 * <WaterfallBar className={span.failed ? 'before:bg-destructive' : undefined} />
 */
function WaterfallBar({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallPrimitive.WaterfallBar>) {
  return (
    <WaterfallPrimitive.WaterfallBar
      className={cn(
        'relative me-3 min-w-0 outline-none before:absolute before:start-(--waterfall-start) before:top-1/2 before:h-3 before:w-(--waterfall-size) before:min-w-0.5 before:-translate-y-1/2 before:rounded-[3px] before:bg-primary focus-visible:inset-ring-2 focus-visible:inset-ring-ring',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Drives a waterfall from outside: `expandAll()`, `collapseAll()`, or `reveal(value)`, which opens a
 * span's ancestors and focuses its row. Pass it as `controller`, one per waterfall.
 *
 * @example
 * const [spans] = React.useState(() => createWaterfallController())
 * <Button onClick={() => spans.expandAll()}>Expand all</Button>
 * <Waterfall aria-label="Checkout" items={trace} controller={spans} />
 */
const createWaterfallController = WaterfallPrimitive.createWaterfallController

/**
 * The spans that show, in order, with their `level` and `index`: render a `WaterfallRow` for each, or
 * only for the ones in view in a trace of thousands.
 *
 * @example
 * visibleWaterfallRows(trace, expanded).map(({ item }) => (
 *   <WaterfallRow key={item.value} value={item.value}>…</WaterfallRow>
 * ))
 */
const visibleWaterfallRows = WaterfallPrimitive.visibleWaterfallRows

export {
  createWaterfallController,
  visibleWaterfallRows,
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
}
export type { WaterfallData, WaterfallDataItem, WaterfallProps }
