"use client"

import * as React from "react"
import {
  Radio,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
} from "@ui-sdk/react/radio"
import { cn } from "@/lib/dx-cn"

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive>) {
  return (
    <RadioGroupPrimitive
      className={cn(
"grid w-full grid-cols-1 gap-2",
 className)}
      {...props}
    />
  )
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof Radio>) {
  return (
    <Radio
      className={cn(
"group/radio-group-item peer relative flex aspect-square size-4 shrink-0 items-center justify-center rounded-full bg-background inset-ring inset-ring-input transition-[color,background-color,box-shadow] outline-none after:absolute after:-inset-x-3 after:-inset-y-2",

"data-checked:bg-indicator data-checked:inset-ring-indicator",

"focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus focus-visible:data-checked:inset-ring-ring",

"aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error aria-invalid:data-checked:inset-ring-input-invalid",

"data-disabled:cursor-not-allowed data-disabled:bg-disabled data-disabled:inset-ring-disabled-border data-disabled:data-checked:bg-surface-border-2 data-disabled:data-checked:inset-ring-disabled-border",

"data-disabled:aria-invalid:inset-ring-input-invalid data-disabled:aria-invalid:data-checked:bg-disabled data-disabled:aria-invalid:data-checked:inset-ring-input-invalid",

        className
      )}
      {...props}
    >
      <RadioIndicator className="flex size-4 items-center justify-center">
        <span className="size-2 rounded-full bg-background" />
      </RadioIndicator>
    </Radio>
  )
}

export { RadioGroup, RadioGroupItem }
