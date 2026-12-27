'use client'

import * as ToolbarPrimitive from '@ui-sdk/react/toolbar'
import * as React from 'react'
import { cn, type VariantProps } from 'tailwind-variants'

import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/**
 * A bar of controls with one tab stop: Tab enters it once, and the arrow keys move between its
 * controls. Use it over a table, an editor or a canvas, and name it with `aria-label`.
 *
 * `Toggle` and `ToggleGroup` join by themselves. A button, a `Select` or a menu joins through
 * `ToolbarButton`, and a text field through `ToolbarInput`. The bar wraps when it is out of room.
 *
 * @example
 * <Toolbar aria-label="Text">
 *   <ToggleGroup multiple size="sm" aria-label="Style">
 *     <ToggleGroupItem value="bold" aria-label="Bold"><IconBold /></ToggleGroupItem>
 *     <ToggleGroupItem value="italic" aria-label="Italic"><IconItalic /></ToggleGroupItem>
 *   </ToggleGroup>
 *   <ToolbarSeparator />
 *   <ToolbarButton onClick={insertLink}><IconLink /> Link</ToolbarButton>
 * </Toolbar>
 *
 * @example
 * // A Select and a menu keep their own look and keys
 * <Toolbar aria-label="Orders">
 *   <Select items={STATUSES} defaultValue="all">
 *     <ToolbarButton render={<SelectTrigger size="sm" />} aria-label="Status">
 *       <SelectValue />
 *     </ToolbarButton>
 *     <SelectContent>…</SelectContent>
 *   </Select>
 *   <DropdownMenu>
 *     <ToolbarButton render={<DropdownMenuTrigger />}>More</ToolbarButton>
 *     <DropdownMenuContent>…</DropdownMenuContent>
 *   </DropdownMenu>
 * </Toolbar>
 */
function Toolbar({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.Toolbar>) {
  return (
    <ToolbarPrimitive.Toolbar
      className={cn(
        'flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border bg-card p-1 text-card-foreground shadow-xs data-vertical:flex-col data-vertical:flex-nowrap data-vertical:items-stretch',
        className,
      )}
      {...props}
    />
  )
}

/**
 * A `Button` in the bar, with its `variant`, `size` and `color` (a small `ghost` one by default). A
 * disabled one can still be reached with the arrow keys, so people find it. `render` puts another
 * control in its place: a `SelectTrigger`, a `DropdownMenuTrigger`, a link.
 *
 * @example
 * <ToolbarButton size="icon-sm" aria-label="Undo" disabled={!canUndo} onClick={undo}>
 *   <IconArrowBackUp />
 * </ToolbarButton>
 *
 * @example
 * <ToolbarButton render={<SelectTrigger size="sm" />} aria-label="Status">
 *   <SelectValue />
 * </ToolbarButton>
 */
function ToolbarButton({
  variant = 'ghost',
  size = 'sm',
  color,
  render,
  ...props
}: Omit<React.ComponentProps<typeof ToolbarPrimitive.ToolbarButton>, 'color'> &
  VariantProps<typeof buttonVariants>) {
  return (
    <ToolbarPrimitive.ToolbarButton
      render={render ?? <Button variant={variant} size={size} color={color} />}
      {...props}
    />
  )
}

/**
 * A link in the bar, looking like a `ghost` button. Enter follows it.
 *
 * @example
 * <ToolbarLink render={<Link to="/orders/export" />}>Export</ToolbarLink>
 */
function ToolbarLink({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.ToolbarLink>) {
  return (
    <ToolbarPrimitive.ToolbarLink
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'sm' }),
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

/**
 * An `Input` in the bar. The arrow keys move its caret, and leave it only from the end of the text.
 *
 * @example
 * <ToolbarInput aria-label="Find" placeholder="Find…" className="w-40" />
 */
function ToolbarInput({
  className,
  render,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.ToolbarInput>) {
  return (
    <ToolbarPrimitive.ToolbarInput
      render={render ?? <Input />}
      className={cn('h-8.5 w-48 px-3', className)}
      {...props}
    />
  )
}

/**
 * Related controls, named with `aria-label`. `disabled` turns them all off.
 *
 * @example
 * <ToolbarGroup aria-label="History">
 *   <ToolbarButton size="icon-sm" aria-label="Undo"><IconArrowBackUp /></ToolbarButton>
 *   <ToolbarButton size="icon-sm" aria-label="Redo"><IconArrowForwardUp /></ToolbarButton>
 * </ToolbarGroup>
 */
function ToolbarGroup({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.ToolbarGroup>) {
  return (
    <ToolbarPrimitive.ToolbarGroup
      className={cn(
        'flex items-center gap-1 data-vertical:flex-col data-vertical:items-stretch',
        className,
      )}
      {...props}
    />
  )
}

/**
 * A line across the bar, between two sets of controls.
 *
 * @example
 * <ToolbarSeparator />
 */
function ToolbarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarPrimitive.ToolbarSeparator>) {
  return (
    <ToolbarPrimitive.ToolbarSeparator
      className={cn(
        'shrink-0 bg-border data-horizontal:mx-1 data-horizontal:my-0.5 data-horizontal:h-px data-vertical:mx-0.5 data-vertical:my-1 data-vertical:w-px data-vertical:self-stretch',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Moves the focus into a toolbar from anywhere, for a shortcut like Alt+F10: `toolbar.focus()`. Pass
 * it as `controller`, one per toolbar.
 *
 * @example
 * const [toolbar] = React.useState(createToolbarController)
 * <Toolbar aria-label="Text" controller={toolbar}>…</Toolbar>
 */
const createToolbarController = ToolbarPrimitive.createToolbarController

export {
  createToolbarController,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
}

/** The props of `Toolbar`. */
export type ToolbarProps = React.ComponentProps<typeof Toolbar>
