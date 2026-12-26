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

function Slider({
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
  const values = value ?? defaultValue
  const thumbs = Array.isArray(values) ? values.length : 1

  return (
    <SliderRoot
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      locale={locale ?? appLocale}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      thumbAlignment="edge"
      {...props}
    >
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderTrack className="relative grow overflow-hidden rounded-full bg-foreground/10 select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5">
          <SliderIndicator className="bg-primary select-none data-horizontal:h-full data-vertical:w-full" />
        </SliderTrack>
        {Array.from({ length: thumbs }, (_, index) => (
          <SliderThumb
            key={index}
            index={index}
            aria-label={getAriaLabel?.(index) ?? ariaLabel}
            aria-labelledby={getAriaLabel ? undefined : ariaLabelledby}
            className="block size-4.5 shrink-0 rounded-full border-2 border-primary bg-white shadow-sm ring-ring/25 transition-[color,box-shadow] select-none hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SliderControl>
    </SliderRoot>
  )
}

export { Slider }
