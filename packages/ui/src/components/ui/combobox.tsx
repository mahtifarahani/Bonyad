"use client"

import { UiStringsContext } from "@/lib/ui-strings"
import * as React from "react"
import * as ComboboxPrimitive from "@ui-sdk/react/combobox"
import { cn } from "tailwind-variants"
import {
  LabelScope,
  useLabelPart,
} from "@/components/bonyad/shared/group-label"
import { useListAnnouncement } from "@/components/bonyad/shared/list-data"
import { closeTopOnly } from "@/components/bonyad/shared/close-top-only"
import { usePhoneDrawer } from "@/components/bonyad/shared/phone-drawer"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { IconChevronDown, IconX, IconCheck } from "@tabler/icons-react"

/** Whether a ComboboxInput sits in the popup, under a ComboboxTrigger, and not on the page. */
const InPopupContext = React.createContext(false)

/** The ComboboxTrigger that opens the popup; without one the popup belongs to the input. */
const TriggerContext = React.createContext<{
  trigger: HTMLElement | null
  setTrigger: React.Dispatch<React.SetStateAction<HTMLElement | null>>
}>({ trigger: null, setTrigger: () => {} })

function Combobox<T = string, Multiple extends boolean | undefined = false>({
  controller,
  onOpenChange,
  onOpenChangeComplete,
  onValueChange,
  ...props
}: ComboboxPrimitive.ComboboxProps<T, Multiple>) {
  const announcement = useListAnnouncement()
  const phone = usePhoneDrawer()
  const [ownController] = React.useState(() =>
    ComboboxPrimitive.createComboboxController<T, Multiple>()
  )
  const combobox = controller ?? ownController
  const returnFocus = React.useRef<(() => void) | null>(null)
  const leftWithTab = React.useRef(false)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const triggerContext = React.useMemo(
    () => ({ trigger, setTrigger }),
    [trigger]
  )

  const changeOpen: typeof onOpenChange = (open, details) => {
    onOpenChange?.(open, details)
    if (details.canceled) return
    leftWithTab.current = details.reason === "focus-out"
    if (!open) return
    const { event } = details
    const trigger =
      event?.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-combobox-popup-trigger]")
        : null
    const touch = event instanceof PointerEvent && event.pointerType === "touch"
    returnFocus.current = trigger
      ? () => trigger.focus()
      : phone && !touch
        ? () => combobox.focus()
        : null
    // Safari doesn't focus a pressed button, and the popup gives focus back to what had it.
    trigger?.focus()
    // Search from empty, not from the label of the selected option.
    if (trigger || phone) combobox.setQuery("")
    // In a field on the page, select that label, so typing replaces it. UI SDK has focused the input
    // by now, and waiting any longer would select what a fast typist has typed.
    else if (details.reason !== "input-change") {
      const input = document.activeElement
      if (input instanceof HTMLInputElement) input.select()
    }
  }
  const completeOpenChange = (open: boolean) => {
    const lost = document.activeElement === document.body
    if (!open && (lost || (phone && !leftWithTab.current)))
      returnFocus.current?.()
    onOpenChangeComplete?.(open)
  }
  const changeValue = (
    value: unknown,
    details: { reason: string; cancel: () => void }
  ) => {
    // Emptying the drawer's search keeps the selected option.
    if (phone && value === null && details.reason === "input-change")
      details.cancel()
    else
      (onValueChange as typeof changeValue | undefined)?.(value, details)
  }

  return (
    <TriggerContext value={triggerContext}>
      <ComboboxPrimitive.Combobox<T, Multiple>
        {...({
          announcement,
          presentation: phone ? "sheet" : "popover",
          ...props,
          controller: combobox,
          onOpenChange: closeTopOnly(changeOpen),
          onOpenChangeComplete: completeOpenChange,
          onValueChange: changeValue,
        } as ComboboxPrimitive.ComboboxProps<T, Multiple>)}
      />
    </TriggerContext>
  )
}

function ComboboxValue({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxValue>,
  "children"
> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children?: React.ReactNode | ((value: any) => React.ReactNode)
}) {
  return (
    <ComboboxPrimitive.ComboboxValue {...props}>
      {typeof children === "function"
        ? (state) => children(state.value)
        : children}
    </ComboboxPrimitive.ComboboxValue>
  )
}

function ComboboxTrigger({
  className,
  children,
  ref,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxTrigger>,
  "children"
> & {
  children?: React.ReactNode
}) {
  const { setTrigger } = React.use(TriggerContext)
  const shareTrigger = React.useCallback(
    (node: HTMLButtonElement | null) => {
      setTrigger(node)
      const cleanup = typeof ref === "function" ? ref(node) : undefined
      if (ref && typeof ref !== "function") ref.current = node
      // React calls a ref with a cleanup without null at the end, so this one always has one.
      return () => {
        setTrigger((now) => (now === node ? null : now))
        if (typeof cleanup === "function") cleanup()
        else if (typeof ref === "function") ref(null)
        else if (ref) ref.current = null
      }
    },
    [ref, setTrigger]
  )
  return (
    <ComboboxPrimitive.ComboboxTrigger
      ref={shareTrigger}
      data-combobox-popup-trigger=""
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <IconChevronDown className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.ComboboxTrigger>
  )
}

function ComboboxClear({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxClear>) {
  return (
    <ComboboxPrimitive.ComboboxClear
      aria-label={React.use(UiStringsContext)["Clear"]}
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn("relative disabled:opacity-100 max-md:after:absolute max-md:after:-inset-2", className)}
      {...props}
    >
      <IconX className="pointer-events-none" />
    </ComboboxPrimitive.ComboboxClear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  placeholder,
  autoFocus,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxInput> & {
  children?: React.ReactNode
  showTrigger?: boolean
  showClear?: boolean
}) {
  const phone = usePhoneDrawer()
  const inPopup = React.use(InPopupContext)
  const searchOptions = React.use(UiStringsContext)["Search options"]
  return (
    <InputGroup data-disabled={disabled ? "true" : undefined} className={cn("w-auto", className)}>
      <ComboboxPrimitive.ComboboxInput
        disabled={disabled}
        // On a phone, focus would bring up the keyboard over the options.
        autoFocus={autoFocus ?? (inPopup && !phone)}
        placeholder={placeholder ?? (phone ? searchOptions : undefined)}
        render={
          <input
            data-slot="input-group-control"
            className="h-9 w-full min-w-0 flex-1 rounded-none border-0 border-input bg-transparent px-3.5 py-1 text-base shadow-none ring-0 transition-[color,box-shadow] outline-none file:h-7 file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-0 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-0 aria-invalid:ring-destructive/20 md:text-sm dark:bg-transparent dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
          />
        }
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <ComboboxPrimitive.ComboboxTrigger
            aria-label={React.use(UiStringsContext)["Show options"]}
            render={<InputGroupButton size="icon-xs" variant="ghost" />}
            className="relative group-has-data-[slot=combobox-clear]/input-group:hidden disabled:opacity-100 data-pressed:bg-transparent max-md:after:absolute max-md:after:-inset-2 [&_svg:not([class*='size-'])]:size-4"
            disabled={disabled}
          >
            <IconChevronDown className="pointer-events-none size-4 text-muted-foreground" />
          </ComboboxPrimitive.ComboboxTrigger>
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxContent>,
  "anchor" | "children"
> & {
  children?: React.ReactNode
  anchor?:
    | React.ComponentProps<typeof ComboboxPrimitive.ComboboxContent>["anchor"]
    | React.RefObject<HTMLElement | null>
}) {
  const { trigger } = React.use(TriggerContext)
  return (
    <ComboboxPrimitive.ComboboxContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={
        typeof anchor === "object" && anchor !== null && "current" in anchor
          ? anchor.current
          : (anchor ?? trigger ?? undefined)
      }
      data-chips={!!anchor}
      className={cn("group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-border duration-100 data-[chips=true]:min-w-(--anchor-width) data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className )}
      {...props}
    >
      <InPopupContext value={true}>{children}</InPopupContext>
    </ComboboxPrimitive.ComboboxContent>
  )
}

function ComboboxList({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxList>,
  "children"
> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children?: React.ReactNode | ((item: any, index: number) => React.ReactNode)
}) {
  return (
    <ComboboxPrimitive.ComboboxList
      aria-label={React.use(UiStringsContext)["Options"]}
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1.5 [--available-height:inherit] data-empty:p-0",
        className
      )}
      {...props}
    >
      {typeof children === "function"
        ? (state) => state.items.map((item, index) => children(item, index))
        : children}
    </ComboboxPrimitive.ComboboxList>
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxItem>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <ComboboxPrimitive.ComboboxItem
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pe-8 ps-2.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ComboboxItemIndicator className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
        <IconCheck className="pointer-events-none" />
      </ComboboxPrimitive.ComboboxItemIndicator>
    </ComboboxPrimitive.ComboboxItem>
  )
}

function ComboboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxGroup>) {
  return (
    <LabelScope value={true}>
      <ComboboxPrimitive.ComboboxGroup className={cn(className)} {...props} />
    </LabelScope>
  )
}

function ComboboxLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxGroupLabel>) {
  const Label = useLabelPart(ComboboxPrimitive.ComboboxGroupLabel)
  return (
    <Label
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxEmpty({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxEmpty>) {
  return (
    <ComboboxPrimitive.ComboboxEmpty
      className={cn(
        "hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxSeparator>) {
  return (
    <ComboboxPrimitive.ComboboxSeparator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxChips>) {
  return (
    <ComboboxPrimitive.ComboboxChips
      className={cn(
        "flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-input bg-(--field-surface) bg-clip-padding px-3.5 py-1.5 text-sm shadow-xs transition-[color,background-color,border-color,box-shadow] hover:border-(--input-hover) focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1.5 data-disabled:opacity-50 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxChip>,
  "children"
> & {
  children?: React.ReactNode
} & {
  showRemove?: boolean
}) {
  return (
    <ComboboxPrimitive.ComboboxChip
      className={cn(
        "flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-data-[slot=button]:pe-0 has-data-[slot=combobox-chip-remove]:pe-0",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ComboboxChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ms-1 opacity-50 hover:opacity-100 disabled:opacity-50"
          aria-label={[React.use(UiStringsContext)["Remove"], typeof children === "string" && children].filter(Boolean).join(" ")}
        >
          <IconX className="pointer-events-none" />
        </ComboboxPrimitive.ComboboxChipRemove>
      )}
    </ComboboxPrimitive.ComboboxChip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxInput>) {
  return (
    <ComboboxPrimitive.ComboboxInput
      className={cn("min-w-16 flex-1 outline-none placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}

/** The props of `Combobox`. */
export type ComboboxProps<T = string, Multiple extends boolean | undefined = false> = ComboboxPrimitive.ComboboxProps<T, Multiple>
