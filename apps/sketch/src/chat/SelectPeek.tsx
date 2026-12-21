import type { AnchorRect } from '../../shared/selector-protocol'

import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'

import { EASE } from '@/lib/motion'

import { FLIP_BELOW, GAP, MIN_HEIGHT } from './selection-geometry'
import { tx } from '@/lib/i18n'

// Read-only note bubble shown while a pin or its selection outline is hovered or focused.
export function SelectPeek({
  rect,
  bounds,
  label,
  note,
}: {
  rect: AnchorRect
  bounds: { w: number; h: number }
  label: string
  note: string
}) {
  const reduced = useReducedMotion()
  const flipped = bounds.h - (rect.y + rect.h + GAP) < FLIP_BELOW
  const right = Math.min(Math.max(rect.x + rect.w, GAP), bounds.w - GAP)
  const top = flipped
    ? Math.max(rect.y - GAP, GAP + MIN_HEIGHT)
    : Math.min(rect.y + rect.h + GAP, bounds.h - GAP - MIN_HEIGHT)
  return (
    <div
      data-testid="select-peek"
      className="pointer-events-none absolute z-10"
      style={{
        left: 0,
        top: 0,
        transform: `translate(${right}px, ${top}px) translate(-100%, ${flipped ? '-100%' : '0'})`,
      }}
    >
      <m.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: reduced ? 0.12 : 0.14, ease: EASE.out }}
        style={{ transformOrigin: flipped ? 'bottom right' : 'top right' }}
        className="w-max max-w-[320px] rounded-[14px] bg-foreground px-3 py-2 text-background shadow-float dark:border dark:border-border dark:bg-[#262626] dark:text-white"
      >
        <div className="truncate text-xs leading-4 opacity-70">{label}</div>
        <div
          className={`text-sm leading-[22px] break-words whitespace-pre-wrap ${note ? '' : 'opacity-55'}`}
        >
          {note || tx('بدون یادداشت', 'No note')}
        </div>
      </m.div>
    </div>
  )
}
