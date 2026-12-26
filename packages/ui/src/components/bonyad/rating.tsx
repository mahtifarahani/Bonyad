'use client'

import { IconStar, IconStarFilled } from '@tabler/icons-react'
import * as RatingPrimitive from '@ui-sdk/react/rating'
import * as React from 'react'
import { cn, tv, type VariantProps } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { useUiStrings } from '@/lib/ui-strings'

const ratingVariants = tv({
  base: 'group/rating inline-flex w-fit! items-center gap-1 rounded-md p-0.5 outline-none data-[disabled]:opacity-50 aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
  variants: {
    size: {
      sm: '[--rating-size:1rem]',
      default: '[--rating-size:1.25rem]',
      lg: '[--rating-size:1.5rem]',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

type RatingProps = React.ComponentProps<typeof RatingPrimitive.Rating> &
  VariantProps<typeof ratingVariants>

/**
 * A star rating input (1 to 5 by default) or read-only score display, including half and
 * fractional stars that fill from the inline start edge in both LTR and RTL. Works as a
 * `radiogroup` when interactive (or `img` when `readOnly`), with locale-formatted screen-reader
 * labels.
 *
 * @example
 * <Rating aria-label="Score" value={score} onValueChange={setScore} />
 *
 * @example
 * // Read-only average with fractional fill
 * <Rating value={4.5} readOnly />
 */
function Rating({
  className,
  size = 'default',
  getValueLabel,
  children,
  ...props
}: RatingProps) {
  const { formatNumber } = useLocale()
  const strings = useUiStrings()
  const defaultValueLabel = React.useCallback(
    (value: number, max: number) =>
      strings['{value} of {max} stars']
        .replace('{value}', formatNumber(value))
        .replace('{max}', formatNumber(max)),
    [formatNumber, strings],
  )

  return (
    <RatingPrimitive.Rating
      getValueLabel={getValueLabel ?? defaultValueLabel}
      className={
        typeof className === 'function'
          ? (state) => ratingVariants({ size, className: className(state) })
          : ratingVariants({ size, className })
      }
      {...props}
    >
      {children ?? <RatingItem />}
    </RatingPrimitive.Rating>
  )
}

type RatingItemProps = React.ComponentProps<typeof RatingPrimitive.RatingItem>

/**
 * One star inside `Rating`. Renders an outlined star with a start-aligned filled overlay driven
 * by `--rating-fill` unless custom children are passed.
 *
 * @example
 * <Rating aria-label="Score" defaultValue={3}>
 *   <RatingItem />
 * </Rating>
 */
function RatingItem({ className, children, ...props }: RatingItemProps) {
  return (
    <RatingPrimitive.RatingItem
      className={
        typeof className === 'function'
          ? (state) =>
              cn(
                'relative inline-flex size-(--rating-size) shrink-0 items-center justify-center rounded-sm transition-transform duration-150 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/35 data-[disabled]:pointer-events-none data-[highlighted]:scale-105 [&_[role=radio]]:cursor-pointer [&_[role=radio]]:outline-none data-[disabled]:[&_[role=radio]]:cursor-not-allowed data-[readonly]:[&_[role=radio]]:cursor-default',
                className(state),
              )
          : cn(
              'relative inline-flex size-(--rating-size) shrink-0 items-center justify-center rounded-sm transition-transform duration-150 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/35 data-[disabled]:pointer-events-none data-[highlighted]:scale-105 [&_[role=radio]]:cursor-pointer [&_[role=radio]]:outline-none data-[disabled]:[&_[role=radio]]:cursor-not-allowed data-[readonly]:[&_[role=radio]]:cursor-default',
              className,
            )
      }
      {...props}
    >
      {children ?? (
        <>
          <IconStar
            aria-hidden="true"
            className="size-(--rating-size) text-muted-foreground/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 flex overflow-hidden"
            style={{ width: 'calc(var(--rating-fill, 0) * 100%)' }}
          >
            <IconStarFilled className="size-(--rating-size) max-w-none shrink-0 text-warning" />
          </span>
        </>
      )}
    </RatingPrimitive.RatingItem>
  )
}

/**
 * Creates a controller to read, set, or focus a `Rating` imperatively.
 *
 * @example
 * const [controller] = React.useState(() => createRatingController())
 * <Rating aria-label="Score" controller={controller} />
 */
const createRatingController = RatingPrimitive.createRatingController

export { createRatingController, Rating, RatingItem, ratingVariants }
export type { RatingItemProps, RatingProps }
