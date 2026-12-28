'use client'

import { IconAlertCircle, IconCheck } from '@tabler/icons-react'
import * as StepperPrimitive from '@ui-sdk/react/stepper'
import * as React from 'react'
import { cn, type VariantProps } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { buttonVariants } from '@/components/ui/button'
import { useUiStrings } from '@/lib/ui-strings'

const StepperItemErrorContext = React.createContext(false)
/** Tells a `StepperTrigger` that its title is inside it. */
const StepperTriggerContext = React.createContext<
  ((titled: boolean) => void) | undefined
>(undefined)

function mergeClassName<S>(
  base: string,
  className?: string | ((state: S) => string | undefined),
): string | ((state: S) => string | undefined) {
  return typeof className === 'function'
    ? (state) => cn(base, className(state))
    : cn(base, className)
}

type StepperProps<T extends string = string> = React.ComponentProps<
  typeof StepperPrimitive.Stepper<T>
>

/**
 * A multi-step flow (checkout, form wizard, import) with done, current, error and disabled steps.
 * Supports horizontal and vertical layouts, linear or free navigation, RTL connectors and arrow
 * keys, and locale-formatted step numbers.
 *
 * On a phone a horizontal one shows the numbers and only the current step's title.
 *
 * @example
 * <Stepper aria-label="Import">
 *   <StepperList>
 *     <StepperItem value="upload">
 *       <StepperTrigger>
 *         <StepperIndicator>{1}</StepperIndicator>
 *       </StepperTrigger>
 *       <StepperTitle>Upload</StepperTitle>
 *       <StepperSeparator />
 *     </StepperItem>
 *     <StepperItem value="review">
 *       <StepperTrigger>
 *         <StepperIndicator>{2}</StepperIndicator>
 *       </StepperTrigger>
 *       <StepperTitle>Review</StepperTitle>
 *     </StepperItem>
 *   </StepperList>
 *   <StepperPanel value="upload">Choose a CSV file.</StepperPanel>
 *   <StepperPanel value="review">Confirm imported rows.</StepperPanel>
 *   <div className="flex gap-2">
 *     <StepperPrevious />
 *     <StepperNext />
 *   </div>
 * </Stepper>
 */
function Stepper<T extends string = string>({
  className,
  ...props
}: StepperProps<T>) {
  return (
    <StepperPrimitive.Stepper
      className={mergeClassName(
        'group/stepper flex w-full flex-col gap-4',
        className,
      )}
      {...props}
    />
  )
}

type StepperListProps = React.ComponentProps<
  typeof StepperPrimitive.StepperList
>

/**
 * The ordered list of steps inside a `Stepper`.
 *
 * @example
 * <StepperList>
 *   <StepperItem value="one">…</StepperItem>
 * </StepperList>
 */
function StepperList({ className, ...props }: StepperListProps) {
  return (
    <StepperPrimitive.StepperList
      className={mergeClassName(
        'flex w-full items-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden data-[orientation=vertical]:flex-col data-[orientation=vertical]:overflow-visible',
        className,
      )}
      {...props}
    />
  )
}

type StepperItemProps = React.ComponentProps<
  typeof StepperPrimitive.StepperItem
> & {
  /** Marks the step as having a validation or processing error. */
  error?: boolean
}

/**
 * One step in a `StepperList`. Pass `completed`, `disabled`, or `error` to mark its state.
 *
 * @example
 * <StepperItem value="payment" error>
 *   <StepperTrigger>
 *     <StepperIndicator>{2}</StepperIndicator>
 *   </StepperTrigger>
 *   <StepperTitle>Payment</StepperTitle>
 *   <StepperDescription>Card declined</StepperDescription>
 * </StepperItem>
 */
function StepperItem({
  className,
  error = false,
  children,
  ...props
}: StepperItemProps) {
  return (
    <StepperItemErrorContext value={error}>
      <StepperPrimitive.StepperItem
        data-error={error ? '' : undefined}
        className={mergeClassName(
          // On a phone a row: the numbers with a line between them, and only the current step's title.
          'max-sm:data-[orientation=horizontal]:self-center max-sm:data-[orientation=horizontal]:grow max-sm:data-[orientation=horizontal]:shrink-0 max-sm:data-[orientation=horizontal]:basis-auto max-sm:data-[orientation=horizontal]:data-[current]:shrink max-sm:data-[orientation=horizontal]:flex-row max-sm:data-[orientation=horizontal]:gap-2 max-sm:data-[orientation=horizontal]:last:grow-0 group/stepper-item relative flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center data-[orientation=vertical]:grid data-[orientation=vertical]:grid-cols-[2rem_minmax(0,1fr)] data-[orientation=vertical]:items-start data-[orientation=vertical]:gap-x-3 data-[orientation=vertical]:gap-y-0.5 data-[orientation=vertical]:pb-6 data-[orientation=vertical]:text-start data-[orientation=vertical]:last:pb-0',
          className,
        )}
        {...props}
      >
        {children}
      </StepperPrimitive.StepperItem>
    </StepperItemErrorContext>
  )
}

type StepperTriggerProps = React.ComponentProps<
  typeof StepperPrimitive.StepperTrigger
>

/**
 * The button that selects a step. Named by `StepperTitle` and described by `StepperDescription`.
 *
 * @example
 * <StepperTrigger>
 *   <StepperIndicator>{1}</StepperIndicator>
 * </StepperTrigger>
 */
function StepperTrigger({ className, ...props }: StepperTriggerProps) {
  const error = React.use(StepperItemErrorContext)
  const [titled, setTitled] = React.useState(false)
  return (
    <StepperTriggerContext value={setTitled}>
      <StepperPrimitive.StepperTrigger
        data-error={error ? '' : undefined}
        className={mergeClassName(
          // The title may be inside too: it then stands where it would beside the trigger.
          'has-data-[slot=stepper-title]:max-w-full has-data-[slot=stepper-title]:flex-col has-data-[slot=stepper-title]:gap-1.5 has-data-[slot=stepper-title]:rounded-md max-sm:data-[orientation=horizontal]:has-data-[slot=stepper-title]:min-w-0 max-sm:data-[orientation=horizontal]:has-data-[slot=stepper-title]:shrink max-sm:data-[orientation=horizontal]:has-data-[slot=stepper-title]:flex-row data-[orientation=vertical]:has-data-[slot=stepper-title]:col-span-2 data-[orientation=vertical]:has-data-[slot=stepper-title]:flex-row data-[orientation=vertical]:has-data-[slot=stepper-title]:gap-3 relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/35 data-[disabled]:cursor-not-allowed data-[orientation=vertical]:col-start-1 data-[orientation=vertical]:row-start-1',
          className,
        )}
        // With the title inside, the button's text (number and title) is its name.
        render={({ 'aria-labelledby': title, ...part }) => (
          <button {...part} aria-labelledby={titled ? undefined : title} />
        )}
        {...props}
      />
    </StepperTriggerContext>
  )
}

type StepperIndicatorProps = React.ComponentProps<
  typeof StepperPrimitive.StepperIndicator
>

/**
 * The circular badge inside `StepperTrigger`. Formats numbers and digit strings in the active
 * locale, and swaps to a check or error icon for completed and error steps.
 *
 * @example
 * <StepperIndicator>{1}</StepperIndicator>
 */
function StepperIndicator({
  className,
  children,
  ...props
}: StepperIndicatorProps) {
  const { formatDigits } = useLocale()
  const error = React.use(StepperItemErrorContext)

  return (
    <StepperPrimitive.StepperIndicator
      data-error={error ? '' : undefined}
      className={mergeClassName(
        'flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold text-muted-foreground tabular-nums transition-colors data-[complete]:border-primary data-[complete]:bg-primary data-[complete]:text-primary-foreground data-[current]:border-primary data-[current]:bg-primary data-[current]:text-primary-foreground data-[current]:shadow-(--shadow-primary) data-[disabled]:opacity-50 data-[error]:border-destructive data-[error]:bg-destructive data-[error]:text-destructive-foreground [&_svg]:size-4',
        className,
      )}
      {...props}
    >
      {typeof children === 'function'
        ? children
        : (state) => {
            const isPrimitiveContent =
              children == null ||
              typeof children === 'number' ||
              typeof children === 'string'
            if (isPrimitiveContent) {
              if (error) return <IconAlertCircle aria-hidden="true" />
              if (state.status === 'complete') {
                return <IconCheck aria-hidden="true" />
              }
              if (
                typeof children === 'number' ||
                typeof children === 'string'
              ) {
                return formatDigits(children)
              }
            }
            return children
          }}
    </StepperPrimitive.StepperIndicator>
  )
}

type StepperSeparatorProps = React.ComponentProps<
  typeof StepperPrimitive.StepperSeparator
>

/**
 * The connector line between a step and the next step. Hidden from assistive technology.
 *
 * @example
 * <StepperSeparator />
 */
function StepperSeparator({ className, ...props }: StepperSeparatorProps) {
  const error = React.use(StepperItemErrorContext)
  return (
    <StepperPrimitive.StepperSeparator
      data-error={error ? '' : undefined}
      className={mergeClassName(
        'max-sm:data-[orientation=horizontal]:static max-sm:data-[orientation=horizontal]:me-2 max-sm:data-[orientation=horizontal]:min-w-2 max-sm:data-[orientation=horizontal]:flex-1 pointer-events-none absolute top-4 start-[calc(50%+1.25rem)] end-[calc(-50%+1.25rem)] h-0.5 rounded-full bg-border transition-colors data-[complete]:bg-primary data-[error]:bg-destructive data-[orientation=vertical]:top-9 data-[orientation=vertical]:bottom-1 data-[orientation=vertical]:start-[calc(1rem-1px)] data-[orientation=vertical]:end-auto data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-0.5',
        className,
      )}
      {...props}
    />
  )
}

type StepperTitleProps = React.ComponentProps<
  typeof StepperPrimitive.StepperTitle
>

/**
 * The title of a step. Names its `StepperTrigger` for screen readers.
 *
 * @example
 * <StepperTitle>Shipping address</StepperTitle>
 */
function StepperTitle({ className, ...props }: StepperTitleProps) {
  const error = React.use(StepperItemErrorContext)
  const setTitled = React.use(StepperTriggerContext)
  React.useLayoutEffect(() => {
    setTitled?.(true)
    return () => setTitled?.(false)
  }, [setTitled])
  return (
    <StepperPrimitive.StepperTitle
      data-error={error ? '' : undefined}
      className={mergeClassName(
        'max-sm:data-[orientation=horizontal]:not-data-[current]:sr-only max-sm:data-[orientation=horizontal]:px-0 max-sm:data-[orientation=horizontal]:text-start max-sm:data-[orientation=horizontal]:text-sm max-sm:data-[orientation=horizontal]:line-clamp-2 max-w-full px-1 text-xs font-medium leading-snug wrap-break-word text-muted-foreground transition-colors sm:text-sm data-[complete]:text-foreground data-[current]:text-foreground data-[error]:text-destructive data-[orientation=vertical]:col-start-2 data-[orientation=vertical]:row-start-1 data-[orientation=vertical]:px-0 data-[orientation=vertical]:pt-1 data-[orientation=vertical]:text-sm',
        className,
      )}
      {...props}
    />
  )
}

type StepperDescriptionProps = React.ComponentProps<
  typeof StepperPrimitive.StepperDescription
>

/**
 * Optional supporting text for a step. Describes its `StepperTrigger` for screen readers.
 *
 * @example
 * <StepperDescription>Where the order ships</StepperDescription>
 */
function StepperDescription({ className, ...props }: StepperDescriptionProps) {
  const error = React.use(StepperItemErrorContext)
  return (
    <StepperPrimitive.StepperDescription
      data-error={error ? '' : undefined}
      className={mergeClassName(
        'hidden max-w-full px-1 text-xs text-muted-foreground sm:block data-[error]:text-destructive data-[orientation=vertical]:col-start-2 data-[orientation=vertical]:row-start-2 data-[orientation=vertical]:block data-[orientation=vertical]:px-0',
        className,
      )}
      {...props}
    />
  )
}

type StepperPanelProps = React.ComponentProps<
  typeof StepperPrimitive.StepperPanel
>

/**
 * Content shown while its matching step `value` is current. Set `keepMounted` to preserve form
 * state when switching steps.
 *
 * @example
 * <StepperPanel value="address" keepMounted>
 *   <AddressForm />
 * </StepperPanel>
 */
function StepperPanel({ className, ...props }: StepperPanelProps) {
  return (
    <StepperPrimitive.StepperPanel
      className={mergeClassName('outline-none', className)}
      {...props}
    />
  )
}

type StepperPreviousProps = React.ComponentProps<
  typeof StepperPrimitive.StepperPrevious
> &
  VariantProps<typeof buttonVariants>

/**
 * Button that moves to the previous enabled step. Defaults to the locale's "Previous" label.
 *
 * @example
 * <StepperPrevious />
 */
function StepperPrevious({
  className,
  variant = 'outline',
  color,
  size = 'default',
  children,
  ...props
}: StepperPreviousProps) {
  const strings = useUiStrings()
  return (
    <StepperPrimitive.StepperPrevious
      className={
        typeof className === 'function'
          ? (state) =>
              buttonVariants({
                variant,
                color,
                size,
                className: className(state),
              })
          : buttonVariants({ variant, color, size, className })
      }
      {...props}
    >
      {children ?? strings.Previous}
    </StepperPrimitive.StepperPrevious>
  )
}

type StepperNextProps = React.ComponentProps<
  typeof StepperPrimitive.StepperNext
> &
  VariantProps<typeof buttonVariants>

/**
 * Button that moves to the next enabled step. Defaults to the locale's "Next" label.
 *
 * @example
 * <StepperNext />
 */
function StepperNext({
  className,
  variant = 'default',
  color,
  size = 'default',
  children,
  ...props
}: StepperNextProps) {
  const strings = useUiStrings()
  return (
    <StepperPrimitive.StepperNext
      className={
        typeof className === 'function'
          ? (state) =>
              buttonVariants({
                variant,
                color,
                size,
                className: className(state),
              })
          : buttonVariants({ variant, color, size, className })
      }
      {...props}
    >
      {children ?? strings.Next}
    </StepperPrimitive.StepperNext>
  )
}

/**
 * Creates a controller to read or move a `Stepper` imperatively.
 *
 * @example
 * const [controller] = React.useState(() => createStepperController())
 * <Stepper controller={controller}>…</Stepper>
 */
const createStepperController = StepperPrimitive.createStepperController

export {
  createStepperController,
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
}
export type {
  StepperDescriptionProps,
  StepperIndicatorProps,
  StepperItemProps,
  StepperListProps,
  StepperNextProps,
  StepperPanelProps,
  StepperPreviousProps,
  StepperProps,
  StepperSeparatorProps,
  StepperTitleProps,
  StepperTriggerProps,
}
