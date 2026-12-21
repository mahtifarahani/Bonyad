import type { Transition } from 'motion/react'

import * as m from 'motion/react-m'

import { cn } from 'tailwind-variants'
import { SPRING, useTransitionFor } from '@/lib/motion'

export function ActivePill({
  group,
  shape,
  transition = SPRING.brisk,
  className,
}: {
  group: string
  shape: 'underline' | 'fill' | 'row'
  transition?: Transition
  className?: string
}) {
  const resolved = useTransitionFor(transition)
  return (
    <m.span
      aria-hidden="true"
      data-testid="active-pill"
      layoutId={`pill-${group}`}
      transition={resolved}
      className={cn(
        'pointer-events-none absolute z-0',
        shape === 'underline'
          ? 'inset-x-0 bottom-0 h-0.5 bg-foreground'
          : 'inset-0',
        shape === 'fill' && 'bg-muted dark:bg-accent',
        shape === 'row' && 'bg-accent',
        className,
      )}
      style={{
        borderRadius:
          shape === 'underline'
            ? 0
            : shape === 'fill'
              ? 'var(--radius-sm)'
              : 'var(--radius-md)',
      }}
    />
  )
}
