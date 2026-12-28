import * as React from "react"
import { cn, tv, type VariantProps } from "@/lib/dx-cn"

import { intentOf } from "@/lib/dx-intent"

const alertVariants = tv({ base: "group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-start has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4", variants:{color: { primary: "", secondary: "", success: "", warning: "", info: "", destructive: "" },variant:{default:"bg-card text-foreground data-intent:text-secondary-foreground",destructive:"bg-card text-destructive-text"}},defaultVariants:{variant:"default"} })

function Alert({
  className,
  variant,
  color,
  ...props
}: Omit<React.ComponentProps<"div">, "color"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      data-intent={intentOf(color)}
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
"text-subtitle-s font-strong group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",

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
"text-body-s text-balance md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",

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
      className={cn(
"absolute top-2 end-2",
 className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
