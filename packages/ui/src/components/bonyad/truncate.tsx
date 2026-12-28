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
  // Stay a plain element without Tooltip until overflow is detected on hover/focus: avoids mounting
  // hundreds of tooltips and avoids [ui-sdk] tooltip accessible-name warnings on plain spans.
  const [overflowed, setOverflowed] = React.useState(false)
  const [textContent, setTextContent] = React.useState<string | null>(null)
  const [accessibleLabel, setAccessibleLabel] = React.useState<string | null>(
    null,
  )
  const ref = React.useRef<HTMLElement>(null)
  const refocusRef = React.useRef(false)

  const isPrimitive =
    typeof children === 'string' || typeof children === 'number'

  const renderProps = render.props as {
    className?: string
    onPointerEnter?: React.PointerEventHandler<HTMLElement>
    onFocus?: React.FocusEventHandler<HTMLElement>
    role?: string
    'aria-label'?: string
    'aria-labelledby'?: string
  }

  React.useLayoutEffect(() => {
    if (overflowed && refocusRef.current) {
      refocusRef.current = false
      ref.current?.focus()
    }
  }, [overflowed])

  const detectOverflow = (element: HTMLElement | null, fromFocus: boolean) => {
    if (!element || element.scrollWidth <= element.clientWidth) return false
    const domText = element.textContent?.trim() ?? ''
    if (tooltip === undefined && !isPrimitive) {
      if (!domText) return false
      setTextContent(domText)
    }
    const label =
      typeof tooltip === 'string' || typeof tooltip === 'number'
        ? String(tooltip)
        : isPrimitive
          ? String(children)
          : domText
    if (label) setAccessibleLabel(label)
    if (fromFocus) refocusRef.current = true
    setOverflowed(true)
    setOpen(true)
    return true
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setOpen(false)
      return
    }
    if (!detectOverflow(ref.current, false)) {
      setOpen(false)
    }
  }

  const mergedClassName = cn(
    'block max-w-full min-w-0 truncate',
    className,
    renderProps.className,
  )

  if (!overflowed) {
    return React.cloneElement(
      render as React.ReactElement<Record<string, unknown>>,
      {
        ref,
        className: mergedClassName,
        onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
          renderProps.onPointerEnter?.(event)
          detectOverflow(event.currentTarget, false)
        },
        onFocus: (event: React.FocusEvent<HTMLElement>) => {
          renderProps.onFocus?.(event)
          detectOverflow(event.currentTarget, true)
        },
      },
      children,
    )
  }

  const content =
    tooltip !== undefined ? tooltip : isPrimitive ? children : textContent

  // Plain generic elements (<span>/<div>) are not named by content in ARIA; give them a valid
  // non-interactive role with aria-label so TooltipTrigger satisfies accessible-name checks
  // without failing axe `aria-prohibited-attr` or nesting interactive roles inside buttons.
  const needsGenericRole =
    (render.type === 'span' || render.type === 'div') &&
    !renderProps.role &&
    !renderProps['aria-label'] &&
    !renderProps['aria-labelledby'] &&
    Boolean(accessibleLabel)

  const triggerRender = needsGenericRole
    ? React.cloneElement(
        render as React.ReactElement<Record<string, unknown>>,
        {
          role: 'group',
          'aria-label': accessibleLabel,
        },
      )
    : render

  return (
    <Tooltip open={open} onOpenChange={handleOpenChange}>
      <TooltipTrigger
        ref={ref as never}
        render={triggerRender}
        className={cn('block max-w-full min-w-0 truncate', className)}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side={side} className="break-words">
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

export { Truncate }
