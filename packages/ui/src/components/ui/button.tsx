import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { tv, type VariantProps } from "tailwind-variants"

const buttonVariants = tv({
  base: "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,scale] duration-150 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-(--shadow-primary) hover:bg-(--primary-hover) aria-expanded:bg-(--primary-hover)",
        outline:
          "border-border bg-card text-foreground shadow-xs hover:border-(--input-hover) hover:bg-accent/60 aria-expanded:bg-accent/60 aria-expanded:text-foreground dark:hover:bg-accent",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground",
        destructive:
          "border-destructive-soft/50 bg-destructive-soft/16 text-destructive hover:border-destructive-soft/80 hover:bg-destructive-soft/24 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:border-destructive-soft/30 dark:focus-visible:ring-destructive/40",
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
      size: {
        default:
          "h-10 gap-2 px-4 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
        xs: "h-7 gap-1 rounded-sm px-2.5 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8.5 gap-1.5 px-3 text-[13px] in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5",
        lg: "h-11 gap-2 px-5 text-[15px] has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4",
        icon: "size-10",
        "icon-xs":
          "size-7 rounded-sm in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8.5 in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-11",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        color: ["secondary", "success", "warning", "info", "destructive"],
        class:
          "bg-tone text-tone-foreground shadow-none hover:bg-tone/90 aria-expanded:bg-tone/90 focus-visible:border-tone-text/40 focus-visible:ring-tone-text/20 dark:focus-visible:ring-tone-text/40",
      },
      {
        variant: "secondary",
        color: ["primary", "success", "warning", "info", "destructive"],
        class:
          "border-tone-soft/50 bg-tone-soft/16 text-tone-text hover:border-tone-soft/80 hover:bg-tone-soft/24 aria-expanded:bg-tone-soft/24 aria-expanded:text-tone-text dark:border-tone-soft/30 focus-visible:border-tone-text/40 focus-visible:ring-tone-text/20 dark:focus-visible:ring-tone-text/40",
      },
      {
        variant: "outline",
        color: ["primary", "secondary", "success", "warning", "info", "destructive"],
        class:
          "border-tone-text/30 text-tone-text hover:border-tone-text/50 hover:bg-tone-soft/16 aria-expanded:bg-tone-soft/16 aria-expanded:text-tone-text focus-visible:border-tone-text/40 focus-visible:ring-tone-text/20 dark:focus-visible:ring-tone-text/40",
      },
      {
        variant: "ghost",
        color: ["primary", "secondary", "success", "warning", "info", "destructive"],
        class:
          "text-tone-text hover:bg-tone-soft/16 hover:text-tone-text aria-expanded:bg-tone-soft/16 aria-expanded:text-tone-text focus-visible:border-tone-text/40 focus-visible:ring-tone-text/20 dark:focus-visible:ring-tone-text/40",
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
      size: "default",
    },
  }
)

/** `<a href>`, or a router's `<Link to>`. */
function isLink(render: ButtonPrimitive.Props["render"]) {
  if (!React.isValidElement<{ href?: unknown; to?: unknown }>(render)) return false
  return render.props.href !== undefined || render.props.to !== undefined
}

function Button({
  className,
  variant = "default",
  color,
  size = "default",
  render,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      render={render}
      // Base UI gives every non-<button> role="button"; a link stays a link.
      {...(isLink(render) && { role: undefined })}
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
