import type * as React from "react"
import { cn } from "tailwind-variants"

function AspectRatio({
  ratio,
  className,
  ...props
}: React.ComponentProps<"div"> & { ratio: number }) {
  return (
    <div
      data-slot="aspect-ratio"
      style={
        {
          "--ratio": ratio,
        } as React.CSSProperties
      }
      className={cn("relative aspect-(--ratio)", className)}
      {...props}
    />
  )
}

export { AspectRatio }

/** The props of `AspectRatio`. */
export type AspectRatioProps = React.ComponentProps<typeof AspectRatio>
