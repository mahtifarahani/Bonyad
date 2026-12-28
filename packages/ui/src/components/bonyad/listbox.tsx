'use client'

import { IconCheck } from '@tabler/icons-react'
import * as ListboxPrimitive from '@ui-sdk/react/listbox'
import * as React from 'react'
import { cn } from 'tailwind-variants'

import { useLabelFor } from '@/components/bonyad/shared/use-label-for'

type ListboxProps<
  T = string,
  Multiple extends boolean | undefined = false,
> = ListboxPrimitive.ListboxProps<T, Multiple>

/**
 * A list of choices that stays open: the open list of a `Select`, on the page. Use it when people
 * compare the choices or pick several, and there is room for them; else use `Select` or `Combobox`.
 *
 * `value` is a string or `null`, and a list with `multiple`. One tab stop: the arrow keys and typing
 * move through the options, and select as they move in a single list (`activation="manual"` waits for
 * Space). With `multiple` a press toggles, and Shift picks a range. A long list scrolls; change its
 * height with `max-h-*`. In a form use `field.Listbox` of `@bonyad/ravand`.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="warehouse">Warehouse</FieldLabel>
 *   <Listbox id="warehouse" value={warehouse} onValueChange={setWarehouse}>
 *     <ListboxItem value="north">North</ListboxItem>
 *     <ListboxItem value="south">South</ListboxItem>
 *   </Listbox>
 * </Field>
 *
 * @example
 * // Several choices, in groups
 * <Listbox multiple aria-label="Columns" value={columns} onValueChange={setColumns}>
 *   <ListboxGroup>
 *     <ListboxGroupLabel>Order</ListboxGroupLabel>
 *     <ListboxItem value="number">Number</ListboxItem>
 *     <ListboxItem value="date">Date</ListboxItem>
 *   </ListboxGroup>
 * </Listbox>
 */
function Listbox<T = string, Multiple extends boolean | undefined = false>({
  className,
  ...props
}: ListboxProps<T, Multiple>) {
  const labelledBy = useLabelFor(
    props.id,
    Boolean(props['aria-label'] ?? props['aria-labelledby']),
  )
  return (
    <ListboxPrimitive.Listbox<T, Multiple>
      {...({
        'aria-labelledby': labelledBy,
        className: cn(
          'max-h-72 w-full scroll-p-1.5 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg border border-input bg-(--field-surface) p-1.5 text-foreground shadow-xs transition-[border-color,box-shadow] outline-none has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/20 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-disabled:opacity-50 data-horizontal:flex data-horizontal:w-fit data-horizontal:max-w-full data-horizontal:gap-1 data-horizontal:overflow-x-auto dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
          className,
        ),
        ...props,
      } as ListboxProps<T, Multiple>)}
    />
  )
}

/**
 * One option, with a check when it is chosen. Put an icon in `ListboxItemIcon`. When the content is
 * more than a text, `label` is what typing finds.
 *
 * @example
 * <ListboxItem value="courier" label="Courier">
 *   <ListboxItemIcon><IconBike /></ListboxItemIcon>
 *   <span className="flex flex-col">
 *     Courier
 *     <span className="text-xs text-muted-foreground">Same day, inside the city</span>
 *   </span>
 * </ListboxItem>
 */
function ListboxItem<T = string>({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ListboxPrimitive.ListboxItem<T>>,
  'children'
> & { children?: React.ReactNode }) {
  return (
    <ListboxPrimitive.ListboxItem<T>
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-2 rounded-sm py-1.5 ps-2.5 pe-8 text-start text-sm outline-hidden select-none hover:bg-accent/60 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground max-md:min-h-11 in-data-disabled:pointer-events-none in-data-[orientation=horizontal]:w-auto in-data-[orientation=horizontal]:shrink-0 in-data-[slot=listbox]:data-disabled:in-data-disabled:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ListboxPrimitive.ListboxItemIndicator className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
        <IconCheck />
      </ListboxPrimitive.ListboxItemIndicator>
    </ListboxPrimitive.ListboxItem>
  )
}

/**
 * An option's icon. Screen readers and typing skip it; `mirror` flips an arrow in RTL.
 *
 * @example
 * <ListboxItem value="archive">
 *   <ListboxItemIcon><IconArchive /></ListboxItemIcon>
 *   Archive
 * </ListboxItem>
 */
function ListboxItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxItemIcon>) {
  return (
    <ListboxPrimitive.ListboxItemIcon
      className={cn(
        'flex shrink-0 items-center justify-center text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Options under one heading, named by its `ListboxGroupLabel`. The arrow keys go on from group to group.
 *
 * @example
 * <ListboxGroup>
 *   <ListboxGroupLabel>Payment</ListboxGroupLabel>
 *   <ListboxItem value="paid">Paid</ListboxItem>
 * </ListboxGroup>
 */
function ListboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxGroup>) {
  return (
    <ListboxPrimitive.ListboxGroup
      className={cn('scroll-my-1.5', className)}
      {...props}
    />
  )
}

/**
 * The heading of a `ListboxGroup`.
 *
 * @example
 * <ListboxGroupLabel>Payment</ListboxGroupLabel>
 */
function ListboxGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxGroupLabel>) {
  return (
    <ListboxPrimitive.ListboxGroupLabel
      className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}

/**
 * A line between options or groups. Screen readers skip it.
 *
 * @example
 * <ListboxSeparator />
 */
function ListboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ListboxPrimitive.ListboxSeparator>) {
  return (
    <ListboxPrimitive.ListboxSeparator
      className={cn(
        'pointer-events-none -mx-1.5 my-1.5 h-px bg-border',
        className,
      )}
      {...props}
    />
  )
}

export {
  Listbox,
  ListboxGroup,
  ListboxItem,
  ListboxItemIcon,
  ListboxGroupLabel,
  ListboxSeparator,
}
export type { ListboxProps }
