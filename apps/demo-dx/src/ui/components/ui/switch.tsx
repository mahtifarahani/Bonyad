"use client"

import * as React from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import { cn } from "@/lib/dx-cn"

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive
      data-size={size}
      className={cn(
"peer group/switch relative inline-flex shrink-0 items-center rounded-full p-px transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-[size=default]:h-4.5 data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6",

"data-unchecked:bg-input data-checked:bg-indicator",

"focus-visible:inset-ring focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus focus-visible:data-unchecked:bg-muted",

"aria-invalid:inset-ring aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error aria-invalid:data-unchecked:bg-muted",

"data-disabled:cursor-not-allowed data-disabled:data-unchecked:bg-surface-border-3 data-disabled:data-checked:bg-surface-border-2",

        className
      )}
      {...props}
    >
      <SwitchThumb className="pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 data-checked:translate-x-[calc(100%-2px)] rtl:data-checked:-translate-x-[calc(100%-2px)] data-unchecked:translate-x-0" />
    </SwitchPrimitive>
  )
}

export { Switch }
