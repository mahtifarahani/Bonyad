"use client"

import * as React from "react"
import { cn } from "@/lib/dx-cn"

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
"flex items-center gap-2 text-body-s font-strong text-foreground select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-disabled-foreground peer-disabled:cursor-not-allowed peer-disabled:text-disabled-foreground peer-data-disabled:cursor-not-allowed peer-data-disabled:text-disabled-foreground",

        className
      )}
      {...props}
    />
  )
}

export { Label }
