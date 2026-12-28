import * as React from "react"
import { cn } from "@/lib/dx-cn"
import { IconSelector } from "@tabler/icons-react"

import { NativeSelectControl } from "@/components/bonyad/shared/native-select-control"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
}

function NativeSelect({
  className,
  size = "default",
  ...props
}: NativeSelectProps) {
  return (
    <div
      className={cn(
        "group/native-select relative w-fit has-[select:disabled]:opacity-50",
        className
      )}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <NativeSelectControl
        data-size={size}
        className="h-9 w-full min-w-0 appearance-none rounded-md bg-background py-1 ps-3 pe-9 text-body-s font-regular text-foreground shadow-xs inset-ring inset-ring-input transition-[color,box-shadow] outline-none select-none selection:bg-primary selection:text-primary-foreground focus-visible:shadow-none focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground disabled:inset-ring-disabled-border aria-invalid:shadow-none aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error data-[size=sm]:h-7 data-[size=sm]:py-0.5"
        {...props}
      />
      <IconSelector className="pointer-events-none absolute top-1/2 end-3 size-4 -translate-y-1/2 text-muted-foreground select-none" aria-hidden="true" data-slot="native-select-icon" />
    </div>
  )
}

function NativeSelectOption({
  className,
  ...props
}: React.ComponentProps<"option">) {
  return (
    <option
      data-slot="native-select-option"
      className={cn(
"bg-[Canvas] text-[CanvasText]",
 className)}
      {...props}
    />
  )
}

function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
