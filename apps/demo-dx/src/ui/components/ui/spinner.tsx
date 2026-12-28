"use client"

import { cn } from "@/lib/dx-cn"
import { IconLoader } from "@tabler/icons-react"
import * as React from "react"
import { UiStringsContext } from "@/lib/ui-strings"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <IconLoader data-slot="spinner" role="status" aria-label={React.use(UiStringsContext)["Loading"]} className={cn(
"animate-spin",
 className)} {...props} />
  )
}

export { Spinner }
