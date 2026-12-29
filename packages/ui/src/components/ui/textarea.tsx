import * as React from "react"
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"
import { cn } from "tailwind-variants"

function Textarea({
  className,
  value,
  defaultValue,
  ...props
}: Omit<
  React.ComponentProps<typeof TextareaPrimitive>,
  "className" | "value" | "defaultValue"
> & {
  className?: string
  value?: React.ComponentProps<"textarea">["value"]
  defaultValue?: React.ComponentProps<"textarea">["defaultValue"]
}) {
  return (
    <TextareaPrimitive
      value={value as string | undefined}
      defaultValue={defaultValue as string | undefined}
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-md border border-input bg-(--field-surface) px-3.5 py-2.5 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:border-(--input-hover) placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

/** The props of `Textarea`. */
export type TextareaProps = React.ComponentProps<typeof Textarea>
