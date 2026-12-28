import * as React from "react"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { cn } from "@/lib/dx-cn"

function Input({
  className,
  type,
  ...props
}: React.ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      type={type}
      className={cn(
        "h-8 w-full min-w-0 bg-background px-2.5 py-1 text-body-s font-regular text-foreground inset-ring inset-ring-input transition-[color,box-shadow] outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-body-s file:font-strong file:text-foreground placeholder:text-muted-foreground focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground disabled:inset-ring-disabled-border disabled:placeholder:text-disabled-foreground aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error rounded-lg",
        className
      )}
      {...props}
    />
  )
}

export { Input }
