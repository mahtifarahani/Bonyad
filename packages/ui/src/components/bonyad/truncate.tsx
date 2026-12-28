'use client'

import * as React from 'react'
import { cn } from 'tailwind-variants'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export interface TruncateProps {
  children: React.ReactNode
  /**
   * Tooltip content shown when the text overflows its container. Defaults to `children` (or its
   * text content when `children` is JSX so complex children are not mounted twice).
   */
  tooltip?: React.ReactNode
  /** Classes on the truncated element — typically a width cap such as `max-w-48`. */
  className?: string
  /**
   * The element to truncate when not a plain `<span>`, e.g. a router `<Link />` or `<div />`.
   * @default <span />
   */
  render?: React.ReactElement
  /** Preferred side of the tooltip. @default 'top' */
  side?: React.ComponentProps<typeof TooltipContent>['side']
}

/**
 * Single-line text that cuts off with an ellipsis when it does not fit, and shows the full text in
 * a `Tooltip` on hover or focus — only when the text is actually overflowing
 * (`scrollWidth > clientWidth`).
 *
 * @example
 * <Truncate className="max-w-48">{customer.address}</Truncate>
 *
 * @example
 * // Truncate a link directly:
 * <Truncate render={<Link to="/orders/$id" params={{ id: order.id }} />} className="max-w-40">
 *   {order.title}
 * </Truncate>
 */
function Truncate({
  children,
  tooltip,
  className,
  render = <span />,
  side = 'top',
}: TruncateProps) {
  const [open, setOpen] = React.useState(false)
  // Closed content stays in the page as the trigger's description, so there is none until it is
  // needed: text that fits would be read twice.
  const [overflowed, setOverflowed] = React.useState(false)
  const [textContent, setTextContent] = React.useState<string | null>(null)
  const ref = React.useRef<HTMLElement>(null)

  const isPrimitive =
    typeof children === 'string' || typeof children === 'number'

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setOpen(false)
      return
    }
    const element = ref.current
    if (!element || element.scrollWidth <= element.clientWidth) {
      setOpen(false)
      return
    }
    if (tooltip === undefined && !isPrimitive) {
      const text = element.textContent?.trim() ?? ''
      if (!text) {
        setOpen(false)
        return
      }
      setTextContent(text)
    }
    setOverflowed(true)
    setOpen(true)
  }

  const content =
    tooltip !== undefined ? tooltip : isPrimitive ? children : textContent

  return (
    <Tooltip open={open} onOpenChange={handleOpenChange}>
      <TooltipTrigger
        ref={ref as never}
        render={render}
        className={cn('block max-w-full min-w-0 truncate', className)}
      >
        {children}
      </TooltipTrigger>
      {overflowed && (
        <TooltipContent side={side} className="break-words">
          {content}
        </TooltipContent>
      )}
    </Tooltip>
  )
}

export { Truncate }
