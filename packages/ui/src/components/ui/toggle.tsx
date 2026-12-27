"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle"
import { tv, type VariantProps } from "tailwind-variants"

const toggleVariants = tv({
  base: "group/toggle inline-flex items-center justify-center gap-1 rounded-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-border bg-card shadow-xs hover:bg-accent",
      },
      size: {
        default:
          "h-10 min-w-10 px-3 has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5",
        sm: "h-8.5 min-w-8.5 px-2.5 has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
        lg: "h-11 min-w-11 px-3.5 has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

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

/** The props of `Toggle`. */
export type ToggleProps = React.ComponentProps<typeof Toggle>
