import * as React from "react"
import { tv, type VariantProps } from "@/lib/dx-cn"

import { intentOf } from "@/lib/dx-intent"
import { ButtonBase } from "@/components/bonyad/shared/button-base"

const buttonVariants = tv({ base: "group/button inline-flex shrink-0 items-center justify-center gap-1 rounded-(--btn-r) [--btn-r:var(--btn-radius)] text-body-s font-strong whitespace-nowrap transition-all outline-none select-none focus-visible:inset-ring focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus disabled:pointer-events-none disabled:text-disabled-foreground data-disabled:pointer-events-none data-disabled:text-disabled-foreground aria-invalid:inset-ring aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", variants:{color: { primary: "", secondary: "", success: "", warning: "", info: "", destructive: "" },variant:{default:"bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active data-[dropdown-trigger]:aria-expanded:bg-primary-active disabled:bg-disabled data-disabled:bg-disabled",outline:"inset-ring inset-ring-outline-foreground bg-transparent text-outline-foreground hover:inset-ring-outline-foreground-hover hover:bg-intent-surface-3-hover hover:text-outline-foreground-hover focus-visible:bg-intent-surface-3 active:bg-intent-surface-3-active data-[dropdown-trigger]:aria-expanded:bg-intent-surface-3-active aria-expanded:bg-intent-surface-3-hover disabled:inset-ring-disabled-foreground disabled:bg-disabled data-disabled:inset-ring-disabled-foreground data-disabled:bg-disabled",secondary:"bg-tint text-secondary-foreground hover:bg-tint-hover hover:text-secondary-foreground-hover active:text-secondary-foreground-active data-[dropdown-trigger]:aria-expanded:text-secondary-foreground-active aria-expanded:bg-tint-hover disabled:bg-disabled data-disabled:bg-disabled",ghost:"text-action-foreground hover:bg-intent-surface-4-hover hover:text-secondary-foreground-hover active:bg-intent-surface-4-active data-[dropdown-trigger]:aria-expanded:bg-intent-surface-4-active aria-expanded:bg-intent-surface-4-hover",destructive:"bg-destructive-subtle text-destructive-text hover:bg-destructive-subtle-hover active:bg-destructive-subtle-active data-[dropdown-trigger]:aria-expanded:bg-destructive-subtle-active disabled:bg-disabled data-disabled:bg-disabled",link:"text-action-foreground underline-offset-4 hover:text-secondary-foreground-hover hover:underline"},size:{default:"h-8 px-2.5 [--btn-radius:var(--radius-lg)]",xs:"h-6 px-2 [--btn-radius:var(--radius-sm)] text-caption-m [&_svg:not([class*='size-'])]:size-3",sm:"h-7 px-2.5 [--btn-radius:var(--radius-sm)] text-caption-m",lg:"h-9 px-2.5 [--btn-radius:var(--radius-lg)]",icon:"size-8 [--btn-radius:var(--radius-lg)]","icon-xs":"size-6 [--btn-radius:var(--radius-sm)] [&_svg:not([class*='size-'])]:size-3","icon-sm":"size-7 [--btn-radius:var(--radius-sm)]","icon-lg":"size-9 [--btn-radius:var(--radius-lg)]"},roundness:{default:"supports-[corner-shape:squircle]:[--btn-r:calc(var(--btn-radius)*2)] supports-[corner-shape:squircle]:[corner-shape:squircle]",rounded:"[--btn-r:calc(infinity*1px)]"}},defaultVariants:{variant:"default",size:"default",roundness:"default"} })

function Button({
  className,
  variant = "default",
  color,
  size = "default",
  ...props
}: React.ComponentProps<typeof ButtonBase> &
  VariantProps<typeof buttonVariants>) {
  return (
    <ButtonBase
      data-intent={intentOf(color)}
      // A string unless the app passes a function: a server component can't pass functions on.
      className={
        typeof className === "function"
          ? (state) =>
              buttonVariants({ variant, color, size, className: className(state) })
          : buttonVariants({ variant, color, size, className })
      }
      {...props}
    />
  )
}

export { Button, buttonVariants }
