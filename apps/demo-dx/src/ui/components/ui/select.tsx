"use client"

import * as React from "react"
import * as SelectPrimitive from "@ui-sdk/react/select"
import { cn } from "@/lib/dx-cn"
import { usePhoneDrawer } from "@/components/bonyad/shared/phone-drawer"
import { IconChevronDown, IconCheck } from "@tabler/icons-react"

function Select<T = string, Multiple extends boolean | undefined = false>({
  ...props
}: SelectPrimitive.SelectProps<T, Multiple>) {
  const phone = usePhoneDrawer()
  // shadcn names the empty value with an item: { label: "Select a fruit", value: null }.
  const empty = props.items?.find(
    (item) =>
      typeof item === "object" && "value" in item && item.value === null
  ) as { label?: string } | undefined
  return (
    <SelectPrimitive.Select<T, Multiple>
      {...({
        presentation: phone ? "sheet" : "popover",
        placeholder: empty?.label,
        ...props,
      } as SelectPrimitive.SelectProps<T, Multiple>)}
    />
  )
}

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroup>) {
  return (
    <SelectPrimitive.SelectGroup
      className={cn(
"scroll-my-1",
 className)}
      {...props}
    />
  )
}

function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectValue>) {
  return (
    <SelectPrimitive.SelectValue
      className={cn(
"flex flex-1 text-start",
 className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof SelectPrimitive.SelectTrigger>,
  "children"
> & {
  children?: React.ReactNode
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.SelectTrigger
      data-size={size}
      className={cn(
"relative flex w-fit max-w-full items-center justify-between gap-1 rounded-lg bg-transparent ps-3 pe-9 text-body-s font-strong whitespace-nowrap text-popover-foreground inset-ring inset-ring-outline-foreground outline-none select-none hover:bg-intent-surface-3-hover focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error data-disabled:pointer-events-none data-disabled:bg-disabled data-disabled:inset-ring-disabled-foreground data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-sm *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",

        className
      )}
      {...props}
    >
      {children}
      <IconChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </SelectPrimitive.SelectTrigger>
  )
}

function SelectContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectContent>) {
  return (
    <SelectPrimitive.SelectContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      data-align-trigger={alignItemWithTrigger}
      className={cn(
"p-1 relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md inset-ring inset-ring-border duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
 className )}
      {...props}
    />
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) {
  return (
    <SelectPrimitive.SelectGroupLabel
      className={cn(
"px-2 py-1.5 text-caption-m text-muted-foreground",
 className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.SelectItem>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <SelectPrimitive.SelectItem
      className={cn(
"relative flex w-full cursor-default items-center gap-2 rounded-sm py-1 pe-8 ps-1.5 text-subtitle-s font-strong outline-hidden select-none focus:bg-accent data-disabled:pointer-events-none data-disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",

        className
      )}
      {...props}
    >
      <SelectPrimitive.SelectItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {/* SelectItemText renders text only. Pass anything else as a function so it renders as written. */}
        {typeof children === "string" ? children : () => children}
      </SelectPrimitive.SelectItemText>
      <SelectPrimitive.SelectItemIndicator className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
        <IconCheck className="pointer-events-none" />
      </SelectPrimitive.SelectItemIndicator>
    </SelectPrimitive.SelectItem>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectSeparator>) {
  return (
    <SelectPrimitive.SelectSeparator
      className={cn(
"pointer-events-none -mx-1 my-1 h-px bg-border",
 className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
