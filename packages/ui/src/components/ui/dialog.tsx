"use client"

import * as React from "react"
import * as DialogPrimitive from "@ui-sdk/react/dialog"
import { cn } from "tailwind-variants"
import { closeTopOnly } from "@/components/bonyad/shared/close-top-only"
import { usePhoneDrawer } from "@/components/bonyad/shared/phone-drawer"

import { Button } from "@/components/ui/button"
import { IconX } from "@tabler/icons-react"
import { UiStringsContext } from "@/lib/ui-strings"

function Dialog({
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Dialog>) {
  const phone = usePhoneDrawer()
  return (
    <DialogPrimitive.Dialog
      presentation={phone ? "sheet" : "dialog"}
      onOpenChange={closeTopOnly(onOpenChange)}
      {...props}
    />
  )
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogTrigger>) {
  return <DialogPrimitive.DialogTrigger {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogClose>) {
  return <DialogPrimitive.DialogClose {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogBackdrop>) {
  return (
    <DialogPrimitive.DialogBackdrop
      className={cn(
        "fixed inset-0 bg-(--overlay-scrim) duration-100 supports-backdrop-filter:backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton,
  ...props
}: Omit<
  React.ComponentProps<typeof DialogPrimitive.DialogContent>,
  "children"
> & {
  children?: React.ReactNode
  showCloseButton?: boolean
}) {
  return (
    <>
      <DialogOverlay />
      <DialogPrimitive.DialogContent
        className={cn(
          "fixed top-1/2 start-1/2 grid w-full grid-cols-1 max-w-[calc(100%-2rem)] -translate-x-1/2 rtl:translate-x-1/2 -translate-y-1/2 gap-6 rounded-2xl bg-popover p-6 text-sm text-popover-foreground ring-1 ring-border duration-100 outline-none sm:max-w-md data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton !== false && (
          <DialogPrimitive.DialogClose
            data-wide-only={showCloseButton ? undefined : ""}
            render={
              <Button
                variant="ghost"
                className={cn("overlay-close absolute top-4 end-4 rounded-full text-muted-foreground", !showCloseButton && "max-md:sr-only")}
                size="icon-sm"
              />
            }
          >
            <IconX
            />
            <span className="sr-only">{React.use(UiStringsContext)["Close"]}</span>
          </DialogPrimitive.DialogClose>
        )}
      </DialogPrimitive.DialogContent>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.DialogClose render={<Button variant="outline" />}>
          {React.use(UiStringsContext)["Close"]}
        </DialogPrimitive.DialogClose>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogTitle>) {
  return (
    <DialogPrimitive.DialogTitle
      className={cn("font-heading text-lg leading-snug font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.DialogDescription>) {
  return (
    <DialogPrimitive.DialogDescription
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
}

/** The props of `Dialog`. */
export type DialogProps = React.ComponentProps<typeof Dialog>
