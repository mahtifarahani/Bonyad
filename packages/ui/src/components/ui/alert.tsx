import * as React from "react"
import { cn, tv, type VariantProps } from "tailwind-variants"

const alertVariants = tv({
  base: "group/alert relative grid w-full gap-1 rounded-lg border border-border px-4 py-3.5 text-start text-sm shadow-xs has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-3 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "border-destructive-soft/60 dark:border-destructive-soft/30 bg-destructive-soft/14 text-destructive *:data-[slot=alert-description]:text-destructive *:[svg]:text-current",
      },
      color: {
        primary: "tone-primary",
        secondary: "tone-secondary",
        success: "tone-success",
        warning: "tone-warning",
        info: "tone-info",
        destructive: "tone-destructive",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        color: ["primary", "secondary", "success", "warning", "info", "destructive"],
        class:
          "border-tone-soft/60 dark:border-tone-soft/30 bg-tone-soft/14 text-tone-text *:data-[slot=alert-description]:text-tone-text",
      },
    ],
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  color,
  ...props
}: Omit<React.ComponentProps<"div">, "color"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant, color }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm text-pretty text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-2.5 end-3", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }

/** The props of `Alert`. */
export type AlertProps = React.ComponentProps<typeof Alert>
