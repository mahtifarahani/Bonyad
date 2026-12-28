"use client"

import * as React from "react"
import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"
import { cn } from "tailwind-variants"

import { useLocale } from "@/components/bonyad/locale"
import { useLabelFor } from "@/components/bonyad/shared/use-label-for"

function Slider({
  id,
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  locale,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  getAriaLabel,
  ...props
}: React.ComponentProps<typeof SliderRoot> & {
  /** The name of each thumb of a range, by its index. */
  getAriaLabel?: (index: number) => string
}) {
  // Screen readers hear the value in the app's language.
  const { locale: appLocale } = useLocale()
  // A `<label for>` can't name the thumbs by itself: `id` is on the box around them.
  const labelId = useLabelFor(id, !!(ariaLabel || ariaLabelledby || getAriaLabel))
  const labelledby = ariaLabelledby ?? labelId
  const values = value ?? defaultValue
  const thumbs = Array.isArray(values) ? values.length : 1

  return (
    <SliderRoot
      id={id}
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      locale={locale ?? appLocale}
      aria-label={ariaLabel}
      aria-labelledby={labelledby}
      aria-disabled={props.disabled || undefined}
      thumbAlignment="edge"
      {...props}
    >
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col before:absolute data-horizontal:before:inset-x-0 data-horizontal:before:-inset-y-2.5 data-vertical:before:inset-y-0 data-vertical:before:-inset-x-2.5">
        <SliderTrack className="relative grow overflow-hidden rounded-full bg-foreground/10 select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5">
          <SliderIndicator className="bg-primary select-none data-horizontal:h-full data-vertical:w-full" />
        </SliderTrack>
        {Array.from({ length: thumbs }, (_, index) => (
          <SliderThumb
            key={index}
            index={index}
            aria-label={getAriaLabel?.(index) ?? ariaLabel}
            aria-labelledby={getAriaLabel ? undefined : labelledby}
            className="block size-4.5 shrink-0 rounded-full border-2 border-primary bg-white shadow-sm ring-ring/25 transition-[color,box-shadow] select-none hover:ring-4 has-focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SliderControl>
    </SliderRoot>
  )
}

export { Slider }

/** The props of `Slider`. */
export type SliderProps = React.ComponentProps<typeof Slider>
