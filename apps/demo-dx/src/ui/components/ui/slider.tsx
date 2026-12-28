"use client"

import * as React from "react"
import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"
import { cn } from "@/lib/dx-cn"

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
      className={cn(
"data-horizontal:w-full data-vertical:h-full",
 className)}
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
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderTrack className="relative grow overflow-hidden rounded-full bg-surface-border-3 select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1">
          <SliderIndicator className="bg-indicator select-none data-horizontal:h-full data-vertical:w-full" />
        </SliderTrack>
        {Array.from({ length: thumbs }, (_, index) => (
          <SliderThumb
            key={index}
            index={index}
            aria-label={getAriaLabel?.(index) ?? ariaLabel}
            aria-labelledby={getAriaLabel ? undefined : labelledby}
            className="relative block size-3 shrink-0 rounded-full border border-indicator bg-background ring-shadow-color-focus transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 has-focus-visible:ring-3 active:ring-3 disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SliderControl>
    </SliderRoot>
  )
}

export { Slider }
