"use client"

import { cn } from "tailwind-variants"
import { IconLoader } from "@tabler/icons-react"
import * as React from "react"
import { UiStringsContext } from "@/lib/ui-strings"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <IconLoader data-slot="spinner" role="status" aria-label={React.use(UiStringsContext)["Loading"]} className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }

/** The props of `Spinner`. */
export type SpinnerProps = React.ComponentProps<typeof Spinner>
