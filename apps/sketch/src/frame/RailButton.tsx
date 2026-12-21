import type { IconName } from '@/components/Icon/Icon'
import type { ComponentProps } from 'react'

import { cn } from 'tailwind-variants'
import { Icon } from '@/components/Icon/Icon'

// The icon box is as wide as the 52px rail minus its 8px gutters, so the icon never moves.
export const FADE =
  'transition-opacity duration-(--sidebar-fade-in-duration) delay-(--sidebar-fade-in-duration) group-data-[collapsible=icon]:opacity-0 group-data-[collapsible=icon]:delay-0 group-data-[collapsible=icon]:duration-(--sidebar-fade-out-duration)'

export function RailButton({
  icon,
  children,
  className,
  ...props
}: ComponentProps<'button'> & { icon: IconName }) {
  return (
    <button
      type="button"
      data-sidebar-fade
      className={cn(
        'press flex h-9 w-full items-center overflow-hidden rounded-lg text-sm text-sidebar-foreground/80 transition-[width,background-color,color] duration-(--sidebar-collapse-duration) ease-[var(--ease-out)] outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:w-9',
        className,
      )}
      {...props}
    >
      <span className="grid size-9 shrink-0 place-items-center">
        <Icon name={icon} size={18} />
      </span>
      <span data-sidebar-fade className={cn('ms-2 whitespace-nowrap', FADE)}>
        {children}
      </span>
    </button>
  )
}
