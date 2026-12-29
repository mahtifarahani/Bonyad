import type * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cn, tv, type VariantProps } from "tailwind-variants"

const badgeVariants = tv({
  base: "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "border-border/60 bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "border-destructive-soft/50 bg-tint-destructive-soft/20 text-destructive focus-visible:ring-destructive/20 dark:border-destructive-soft/30 dark:focus-visible:ring-destructive/40 [a]:hover:bg-tint-destructive-soft/24",
        outline:
          "border-border bg-card text-foreground [a]:hover:bg-accent",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      color: {
        primary: "tone-primary",
        secondary: "tone-secondary",
        success: "tone-success",
        warning: "tone-warning",
        info: "tone-info",
        destructive: "tone-destructive",
      },
      shape: {
        default: "",
        count: "min-w-6 px-1.5 py-0 leading-none tabular-nums",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        color: ["secondary", "success", "warning", "info", "destructive"],
        class:
          "bg-tone text-tone-foreground focus-visible:ring-tone-text/20 [a]:hover:bg-tone/90",
      },
      {
        variant: "secondary",
        color: ["primary", "success", "warning", "info", "destructive"],
        class:
          "border-tone-soft/50 bg-tint-tone-soft/20 text-tone-text focus-visible:ring-tone-text/20 dark:border-tone-soft/30 [a]:hover:bg-tint-tone-soft/24",
      },
      {
        variant: "outline",
        color: ["primary", "secondary", "success", "warning", "info", "destructive"],
        class:
          "border-tone-text/30 text-tone-text focus-visible:ring-tone-text/20 [a]:hover:bg-tint-tone-soft/16",
      },
      {
        variant: "ghost",
        color: ["primary", "secondary", "success", "warning", "info", "destructive"],
        class:
          "text-tone-text hover:bg-tint-tone-soft/16 hover:text-tone-text",
      },
      {
        variant: "link",
        color: ["primary", "secondary", "success", "warning", "info", "destructive"],
        class:
          "text-tone-text",
      },
    ],
    defaultVariants: {
      variant: "default",
      shape: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  color,
  shape,
  render,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> & { render?: RenderProp } & VariantProps<
    typeof badgeVariants
  >) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "badge", "data-variant": variant, "data-color": color, "data-shape": shape },
      {
        className: cn(badgeVariants({ variant, color, shape }), className),
      },
      props
    ),
    render
  )
}

export { Badge, badgeVariants }

/** The props of `Badge`. */
export type BadgeProps = React.ComponentProps<typeof Badge>
