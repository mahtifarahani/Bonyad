'use client'

import * as SegmentedControlPrimitive from '@ui-sdk/react/segmented-control'
import * as React from 'react'
import { cn, tv, type VariantProps } from 'tailwind-variants'

const segmentedControlVariants = tv({
  base: 'group/segmented-control relative isolate inline-flex w-fit max-w-full items-center rounded-lg bg-muted p-1 text-muted-foreground ring-1 ring-border/60 ring-inset data-[disabled]:opacity-50 data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch aria-invalid:ring-destructive/60 dark:aria-invalid:ring-destructive/50',
  variants: {
    size: {
      sm: 'h-8.5 text-[13px]',
      default: 'h-10 text-sm',
      lg: 'h-11 text-[15px]',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

type SegmentedControlProps<T extends string = string> = React.ComponentProps<
  typeof SegmentedControlPrimitive.SegmentedControl<T>
> &
  VariantProps<typeof segmentedControlVariants>

/**
 * A form control (`radiogroup`) for choosing one option from a few mutually exclusive choices,
 * with a sliding capsule indicator like `Tabs`. Renders `SegmentedControlIndicator` automatically
 * unless you include one yourself (e.g. with `followHover`).
 *
 * - Use **`SegmentedControl`** to pick a single value in a form, setting, or view filter.
 * - Use **`Tabs`** for navigation between content panels (`tablist` / `tabpanel`).
 * - Use **`ToggleGroup`** for toolbar toggles that can be turned off or combined (`multiple`).
 *
 * @example
 * <SegmentedControl aria-label="Billing period" value={period} onValueChange={setPeriod}>
 *   <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
 *   <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
 * </SegmentedControl>
 */
function SegmentedControl<T extends string = string>({
  className,
  size = 'default',
  children,
  ...props
}: SegmentedControlProps<T>) {
  const hasIndicator =
    typeof children !== 'function' &&
    React.Children.toArray(children).some(
      (child) =>
        React.isValidElement(child) && child.type === SegmentedControlIndicator,
    )

  return (
    <SegmentedControlPrimitive.SegmentedControl
      className={
        typeof className === 'function'
          ? (state) =>
              segmentedControlVariants({ size, className: className(state) })
          : segmentedControlVariants({ size, className })
      }
      {...props}
    >
      {typeof children === 'function' ? (
        children
      ) : (
        <>
          {!hasIndicator && <SegmentedControlIndicator />}
          {children}
        </>
      )}
    </SegmentedControlPrimitive.SegmentedControl>
  )
}

type SegmentedControlItemProps = React.ComponentProps<
  typeof SegmentedControlPrimitive.SegmentedControlItem
>

/**
 * One selectable option inside a `SegmentedControl`. Renders a `radio` button and a hidden native
 * radio input for form submission.
 *
 * @example
 * <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
 */
function SegmentedControlItem({
  className,
  ...props
}: SegmentedControlItemProps) {
  return (
    <SegmentedControlPrimitive.SegmentedControlItem
      className={
        typeof className === 'function'
          ? (state) =>
              cn(
                "relative z-10 inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1 font-medium whitespace-nowrap text-foreground/65 transition-colors outline-none select-none hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 data-[checked]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 group-not-has-[[data-slot=segmented-control-indicator][data-visible]]/segmented-control:data-[checked]:bg-card group-not-has-[[data-slot=segmented-control-indicator][data-visible]]/segmented-control:data-[checked]:shadow-sm dark:text-muted-foreground dark:hover:text-foreground dark:data-[checked]:text-foreground dark:group-not-has-[[data-slot=segmented-control-indicator][data-visible]]/segmented-control:data-[checked]:bg-accent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className(state),
              )
          : cn(
              "relative z-10 inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1 font-medium whitespace-nowrap text-foreground/65 transition-colors outline-none select-none hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 data-[checked]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 group-not-has-[[data-slot=segmented-control-indicator][data-visible]]/segmented-control:data-[checked]:bg-card group-not-has-[[data-slot=segmented-control-indicator][data-visible]]/segmented-control:data-[checked]:shadow-sm dark:text-muted-foreground dark:hover:text-foreground dark:data-[checked]:text-foreground dark:group-not-has-[[data-slot=segmented-control-indicator][data-visible]]/segmented-control:data-[checked]:bg-accent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    />
  )
}

type SegmentedControlIndicatorProps = React.ComponentProps<
  typeof SegmentedControlPrimitive.SegmentedControlIndicator
>

/**
 * The sliding capsule behind the checked `SegmentedControlItem`. Included automatically by
 * `SegmentedControl`; pass explicitly to customize styling or enable `followHover`.
 *
 * @example
 * <SegmentedControlIndicator followHover />
 */
function SegmentedControlIndicator({
  className,
  style,
  ...props
}: SegmentedControlIndicatorProps) {
  const indicatorStyle: React.CSSProperties = {
    top: 'var(--segmented-control-indicator-top)',
    left: 'var(--segmented-control-indicator-left)',
    width: 'var(--segmented-control-indicator-width)',
    height: 'var(--segmented-control-indicator-height)',
  }

  return (
    <SegmentedControlPrimitive.SegmentedControlIndicator
      style={
        typeof style === 'function'
          ? (state) => ({ ...indicatorStyle, ...style(state) })
          : { ...indicatorStyle, ...style }
      }
      className={
        typeof className === 'function'
          ? (state) =>
              cn(
                'pointer-events-none absolute -z-10 rounded-md bg-card shadow-sm ring-1 ring-border/60 transition-[top,left,width,height] duration-200 ease-(--ease-out) motion-reduce:transition-none data-[activation-direction=none]:transition-none not-data-[visible]:opacity-0 dark:bg-accent dark:ring-border',
                className(state),
              )
          : cn(
              'pointer-events-none absolute -z-10 rounded-md bg-card shadow-sm ring-1 ring-border/60 transition-[top,left,width,height] duration-200 ease-(--ease-out) motion-reduce:transition-none data-[activation-direction=none]:transition-none not-data-[visible]:opacity-0 dark:bg-accent dark:ring-border',
              className,
            )
      }
      {...props}
    />
  )
}

/**
 * Creates a controller to read, set, or focus a `SegmentedControl` imperatively.
 *
 * @example
 * const [controller] = React.useState(() => createSegmentedControlController())
 * <SegmentedControl aria-label="View" controller={controller}>…</SegmentedControl>
 */
const createSegmentedControlController =
  SegmentedControlPrimitive.createSegmentedControlController

export {
  createSegmentedControlController,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  segmentedControlVariants,
}
export type {
  SegmentedControlIndicatorProps,
  SegmentedControlItemProps,
  SegmentedControlProps,
}
