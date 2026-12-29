import * as React from "react"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { cn } from "tailwind-variants"

function Input({
  className,
  type,
  value,
  defaultValue,
  ...props
}: Omit<
  React.ComponentProps<typeof InputPrimitive>,
  "className" | "value" | "defaultValue"
> & {
  className?: string
  value?: React.ComponentProps<"input">["value"]
  defaultValue?: React.ComponentProps<"input">["defaultValue"]
}) {
  return (
    <InputPrimitive
      // A number stays one, as in React: as text, "1." would lose its dot while it is typed.
      value={value as string | undefined}
      defaultValue={defaultValue as string | undefined}
      type={type}
      className={cn(
        "h-10 w-full min-w-0 rounded-md border border-input bg-(--field-surface) px-3.5 py-1 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:border-(--input-hover) file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground placeholder-shown:text-ellipsis focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }

/** The props of `Input`. */
export type InputProps = React.ComponentProps<typeof Input>
