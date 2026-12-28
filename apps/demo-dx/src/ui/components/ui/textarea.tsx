import * as React from "react"
import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea"
import { cn } from "@/lib/dx-cn"

function Textarea({
  className,
  ...props
}: React.ComponentProps<typeof TextareaPrimitive>) {
  return (
    <TextareaPrimitive
      className={cn(
"flex field-sizing-content min-h-16 w-full rounded-lg bg-background px-2.5 py-2 text-body-s font-regular text-foreground inset-ring inset-ring-input transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground disabled:inset-ring-disabled-border disabled:placeholder:text-disabled-foreground aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error",

        className
      )}
      {...props}
    />
  )
}

export { Textarea }
