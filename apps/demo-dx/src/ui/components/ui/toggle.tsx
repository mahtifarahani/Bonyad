"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle"
import { tv, type VariantProps } from "@/lib/dx-cn"

const toggleVariants = tv({ base: "group/toggle inline-flex items-center justify-center gap-1 text-body-s font-strong whitespace-nowrap text-foreground transition-[color,background-color,box-shadow] outline-none hover:bg-secondary hover:text-secondary-foreground aria-pressed:bg-secondary aria-pressed:text-secondary-foreground focus-visible:inset-ring focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus disabled:pointer-events-none disabled:text-disabled-foreground data-disabled:pointer-events-none data-disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 has-[>svg:only-child]:not-has-[>[data-icon]]:px-0", variants:{variant:{default:"bg-transparent",outline:"bg-background inset-ring inset-ring-input hover:inset-ring-intent-border-1 aria-pressed:inset-ring-intent-border-1 disabled:bg-disabled disabled:inset-ring-disabled-border data-disabled:bg-disabled data-disabled:inset-ring-disabled-border"},size:{default:"h-8 min-w-8 rounded-lg px-2.5",sm:"h-7 min-w-7 rounded-md px-2.5 text-caption-m [&_svg[data-icon]:not([class*='size-'])]:size-3",lg:"h-9 min-w-9 rounded-lg px-2.5"}},defaultVariants:{variant:"default",size:"default"} })

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      // A string unless the app passes a function: a server component can't pass functions on.
      className={
        typeof className === "function"
          ? (state) => toggleVariants({ variant, size, className: className(state) })
          : toggleVariants({ variant, size, className })
      }
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
