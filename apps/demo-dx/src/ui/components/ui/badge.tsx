import type * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cn, tv, type VariantProps } from "@/lib/dx-cn"

import { intentOf } from "@/lib/dx-intent"

const badgeVariants = tv({ base: "group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden rounded-4xl border border-transparent font-strong whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus aria-invalid:border-input-invalid aria-invalid:ring-shadow-color-error [&>svg]:pointer-events-none [&>svg]:size-3! gap-[5px] px-2 py-[3px] text-caption-s rtl:pt-[2px] rtl:pb-[4px] [&>svg]:rtl:translate-y-px [&>[data-icon=inline-start]]:-ms-1 [&>[data-icon=inline-end]]:-me-1", variants:{color: { primary: "", secondary: "", success: "", warning: "", info: "", destructive: "" },variant:{default:"bg-primary text-primary-foreground [a]:hover:bg-primary-hover",secondary:"bg-tint text-secondary-foreground [a]:hover:bg-tint-hover",destructive:"bg-destructive-subtle text-destructive-text [a]:hover:bg-destructive-subtle-hover",outline:"border-outline-foreground text-outline-foreground [a]:hover:bg-intent-surface-3-hover",ghost:"text-action-foreground hover:bg-intent-surface-4-hover",link:"text-action-foreground underline-offset-4 hover:underline"}},defaultVariants:{variant:"default"} })

function Badge({
  className,
  variant = "default",
  color,
  render,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> & { render?: RenderProp } & VariantProps<
    typeof badgeVariants
  >) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "badge", "data-variant": variant, "data-color": color, "data-intent": intentOf(color) },
      {
        className: cn(badgeVariants({ variant, color }), className),
      },
      props
    ),
    render
  )
}

export { Badge, badgeVariants }
