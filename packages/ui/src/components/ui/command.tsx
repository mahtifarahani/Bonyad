"use client"

import * as React from "react"
import * as CommandPrimitive from "@ui-sdk/react/command"
import { cn } from "tailwind-variants"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  InputGroup,
  InputGroupAddon,
} from "@/components/ui/input-group"
import { IconSearch, IconCheck } from "@tabler/icons-react"
import { UiStringsContext } from "@/lib/ui-strings"
import { useListAnnouncement } from "@/components/bonyad/shared/list-data"

function Command({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.Command>, "children"> & {
  children?: React.ReactNode
}) {
  const announce = useListAnnouncement()
  return (
    <CommandPrimitive.Command
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-xl! bg-popover p-1 text-popover-foreground",
        className
      )}
      {...props}
    >
      {children}
      <CommandPrimitive.CommandStatus className="sr-only">
        {({ count, loading }) => announce({ type: "results", count, loading })}
      </CommandPrimitive.CommandStatus>
    </CommandPrimitive.Command>
  )
}

// Tracks whether the latest user gesture was a key press or pointer press so keyboard shortcuts
// (⌘K) open the command palette instantly while mouse clicks animate.
let lastInputModality: "keyboard" | "pointer" = "pointer"
let modalityListeners = 0

function onKeyDown() {
  lastInputModality = "keyboard"
}

function onPointerDown() {
  lastInputModality = "pointer"
}

function useInputModality() {
  React.useEffect(() => {
    if (modalityListeners === 0) {
      document.addEventListener("keydown", onKeyDown, true)
      document.addEventListener("pointerdown", onPointerDown, true)
    }
    modalityListeners += 1
    return () => {
      modalityListeners -= 1
      if (modalityListeners === 0) {
        document.removeEventListener("keydown", onKeyDown, true)
        document.removeEventListener("pointerdown", onPointerDown, true)
        lastInputModality = "pointer"
      }
    }
  }, [])
}

function CommandDialog({
  title,
  description,
  children,
  className,
  showCloseButton = false,
  open,
  onOpenChange,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  useInputModality()
  const strings = React.use(UiStringsContext)
  const [prevOpen, setPrevOpen] = React.useState(Boolean(open))
  const [instant, setInstant] = React.useState(false)
  if (open !== undefined && Boolean(open) !== prevOpen) {
    setPrevOpen(Boolean(open))
    if (open) setInstant(lastInputModality === "keyboard")
  }
  const bare = React.Children.toArray(children).some(
    (child) =>
      React.isValidElement(child) &&
      (child.type === CommandInput || child.type === CommandList)
  )
  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        if (next && open === undefined) {
          setInstant(lastInputModality === "keyboard")
        }
        onOpenChange?.(next, details)
      }}
      {...props}
    >
      <DialogContent
        data-instant={instant ? "" : undefined}
        className={cn(
          "top-1/3 max-h-[calc(66.667dvh-1rem)] translate-y-0 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-xl! p-0",
          className
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title ?? strings["Command Palette"]}</DialogTitle>
          <DialogDescription>{description ?? strings["Search for a command to run..."]}</DialogDescription>
        </DialogHeader>
        {bare ? <Command>{children}</Command> : children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.CommandInput>) {
  const strings = React.use(UiStringsContext)
  return (
    <div data-slot="command-input-wrapper" className="shrink-0 p-1 pb-0">
      <InputGroup className="h-8! max-md:h-10! rounded-lg! border-(--control-border-strong) shadow-none! focus-within:border-ring *:data-[slot=input-group-addon]:ps-2!">
        <CommandPrimitive.CommandInput
          aria-label={props.placeholder || strings["Search for a command to run..."]}
          className={cn(
            "w-full text-sm text-popover-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <IconSearch className="size-4 shrink-0" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.CommandList>) {
  return (
    <CommandPrimitive.CommandList
      className={cn(
        "no-scrollbar min-h-0 max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.CommandEmpty>) {
  return (
    <CommandPrimitive.CommandEmpty
      // A listbox holds options only; CommandStatus tells screen readers there are no results.
      render={({
        role: _role,
        "aria-live": _live,
        "aria-atomic": _atomic,
        ...empty
      }) => <div {...empty} role="presentation" />}
      className={cn("py-6 text-center text-sm not-data-empty:py-0", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  heading,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandGroup>,
  "children"
> & {
  children?: React.ReactNode
} & {
  heading?: React.ReactNode
}) {
  return (
    <CommandPrimitive.CommandGroup
      className={cn(
        "overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground",
        className
      )}
      {...props}
    >
      {heading && (
        <CommandPrimitive.CommandGroupLabel cmdk-group-heading="">
          {heading}
        </CommandPrimitive.CommandGroupLabel>
      )}
      {children}
    </CommandPrimitive.CommandGroup>
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.CommandSeparator>) {
  return (
    <CommandPrimitive.CommandSeparator
      className={cn("-mx-1 h-px w-auto bg-border", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandItem>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <CommandPrimitive.CommandItem
      className={cn(
        "group/command-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-highlighted:bg-muted data-highlighted:text-foreground data-selected:bg-muted data-selected:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <IconCheck className="ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </CommandPrimitive.CommandItem>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.CommandShortcut>) {
  return (
    <CommandPrimitive.CommandShortcut
      className={cn(
        "ms-auto text-xs tracking-widest text-muted-foreground group-data-highlighted/command-item:text-foreground group-data-selected/command-item:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}

/** The props of `Command`. */
export type CommandProps = React.ComponentProps<typeof Command>
