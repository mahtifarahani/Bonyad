"use client"

import * as React from "react"
import {
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  Popover as PopoverPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/react/popover"
import { cn } from "tailwind-variants"
import { closeTopOnly } from "@/components/bonyad/shared/close-top-only"
import { usePhoneDrawer } from "@/components/bonyad/shared/phone-drawer"
import { usePopupInView } from "@/components/bonyad/shared/popup-in-view"
import { withFirstChild } from "@/components/bonyad/shared/with-first-child"

function Popover({
  onOpenChange,
  openOnHover,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive>) {
  const phone = usePhoneDrawer()
  return (
    <PopoverPrimitive
      presentation={phone ? "sheet" : "popover"}
      openOnHover={!phone && openOnHover}
      onOpenChange={closeTopOnly((open, details) => {
        const { reason, event } = details
        if (
          !open &&
          reason === "focus-out" &&
          event?.target instanceof Element &&
          event.target.closest("[data-bonyad-toast-layer]")
        )
          details.cancel()
        else onOpenChange?.(open, details)
      })}
      {...props}
    />
  )
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverTriggerPrimitive>) {
  return <PopoverTriggerPrimitive {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  anchor,
  children,
  ...props
}: React.ComponentProps<typeof PopoverContentPrimitive>) {
  const phone = usePhoneDrawer()
  const { place, probe } = usePopupInView(side, sideOffset, phone || !!anchor)
  return (
    <PopoverContentPrimitive
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...place}
      anchor={anchor}
      className={cn(
        "flex max-h-[calc(100dvh-1rem)] w-72 overflow-x-hidden overflow-y-auto origin-(--transform-origin) flex-col gap-4 rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-border outline-hidden duration-100 data-starting-style:opacity-0 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95",
        className
      )}
      {...props}
    >
      {withFirstChild(probe, children)}
    </PopoverContentPrimitive>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: React.ComponentProps<typeof PopoverTitlePrimitive>) {
  return (
    <PopoverTitlePrimitive
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof PopoverDescriptionPrimitive>) {
  return (
    <PopoverDescriptionPrimitive
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}

/** The props of `Popover`. */
export type PopoverProps = React.ComponentProps<typeof Popover>
