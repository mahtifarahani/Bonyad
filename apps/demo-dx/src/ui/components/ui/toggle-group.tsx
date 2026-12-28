"use client"

import * as React from "react"
import {
  ToggleGroup as ToggleGroupPrimitive,
  Toggle as TogglePrimitive,
} from "@ui-sdk/react/toggle"
import { cn, type VariantProps } from "@/lib/dx-cn"

import { toggleVariants } from "@/components/ui/toggle"

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: Omit<React.ComponentProps<typeof ToggleGroupPrimitive>, "children"> & {
  children?: React.ReactNode
} & VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }) {
  return (
    <ToggleGroupPrimitive
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
"group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-vertical:flex-col data-vertical:items-stretch",

        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive> &
  VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <TogglePrimitive
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
"shrink-0 focus:z-10 focus-visible:z-10",

"group-data-[spacing=0]/toggle-group:rounded-none",

"group-data-horizontal/toggle-group:data-[spacing=0]:-ms-px group-data-horizontal/toggle-group:data-[spacing=0]:first:ms-0 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-(--tg-r) group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-(--tg-r)",

"group-data-vertical/toggle-group:data-[spacing=0]:-mt-px group-data-vertical/toggle-group:data-[spacing=0]:first:mt-0 group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-(--tg-r) group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-(--tg-r)",

        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),

        className
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }
