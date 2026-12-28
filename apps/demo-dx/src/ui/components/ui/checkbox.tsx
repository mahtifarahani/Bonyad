"use client"

import * as React from "react"
import {
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from "@ui-sdk/react/checkbox"
import { cn } from "@/lib/dx-cn"
import { IconCheck, IconMinus } from "@tabler/icons-react"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      className={cn(
"peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-background text-background inset-ring inset-ring-input transition-[color,background-color,box-shadow] outline-none after:absolute after:-inset-x-3 after:-inset-y-2",

"data-checked:bg-indicator-checked data-checked:inset-ring-transparent data-indeterminate:bg-indicator-checked data-indeterminate:inset-ring-transparent",

"focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus focus-visible:data-checked:inset-ring-ring focus-visible:data-indeterminate:inset-ring-ring",

"aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error aria-invalid:data-checked:inset-ring-transparent aria-invalid:data-indeterminate:inset-ring-transparent",

"data-disabled:cursor-not-allowed data-disabled:bg-disabled data-disabled:inset-ring-disabled-border data-disabled:data-checked:bg-surface-border-2 data-disabled:data-checked:inset-ring-transparent data-disabled:data-indeterminate:bg-surface-border-2 data-disabled:data-indeterminate:inset-ring-transparent",

"data-disabled:aria-invalid:ring-0 data-disabled:aria-invalid:inset-ring-input-invalid data-disabled:aria-invalid:data-checked:bg-disabled data-disabled:aria-invalid:data-checked:inset-ring-input-invalid data-disabled:aria-invalid:data-checked:text-destructive-text data-disabled:aria-invalid:data-indeterminate:bg-disabled data-disabled:aria-invalid:data-indeterminate:inset-ring-input-invalid data-disabled:aria-invalid:data-indeterminate:text-destructive-text",

        className
      )}
      {...props}
    >
      <CheckboxIndicator className="grid place-content-center text-current transition-none [&>svg]:size-3.5">
        {(state) =>
          state.indeterminate ? (
            <IconMinus stroke={2.5} />
          ) : (
            <IconCheck stroke={2.5} />
          )
        }
      </CheckboxIndicator>
    </CheckboxPrimitive>
  )
}

export { Checkbox }
