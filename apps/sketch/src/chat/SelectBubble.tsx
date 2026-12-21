import type { AnchorRect } from '../../shared/selector-protocol'

import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef } from 'react'

import { Icon } from '@/components/Icon/Icon'
import { EASE } from '@/lib/motion'

import { FLIP_BELOW, GAP, MIN_HEIGHT } from './selection-geometry'
import { tx } from '@/lib/i18n'

export function SelectBubble({
  rect,
  bounds,
  value,
  onChange,
  onSave,
  onCancel,
  onRetarget,
}: {
  rect: AnchorRect
  bounds: { w: number; h: number }
  value: string
  onChange(value: string): void
  onSave(): void
  onCancel(): void
  onRetarget(direction: 'up' | 'down'): void
}) {
  const reduced = useReducedMotion()
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => field.current?.focus({ preventScroll: true }), [])
  const width = Math.max(160, Math.min(320, bounds.w - 16))
  const left = Math.min(
    Math.max(rect.x + rect.w - width, GAP),
    Math.max(bounds.w - width - GAP, GAP),
  )
  const flipped = bounds.h - (rect.y + rect.h + GAP) < FLIP_BELOW
  const top = flipped ? rect.y - GAP : rect.y + rect.h + GAP
  const clampedTop = flipped
    ? Math.max(top, GAP + MIN_HEIGHT)
    : Math.min(top, bounds.h - GAP - MIN_HEIGHT)
  return (
    <div
      data-testid="select-bubble"
      className="absolute z-10"
      style={{
        width,
        transform: `translate(${left}px, ${clampedTop}px)${flipped ? ' translateY(-100%)' : ''}`,
        left: 0,
        top: 0,
      }}
    >
      <m.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: reduced ? 0.12 : 0.16, ease: EASE.out }}
        style={{ transformOrigin: flipped ? 'bottom right' : 'top right' }}
        className="flex items-end gap-2 rounded-[14px] bg-foreground py-1.5 ps-3 pe-1.5 text-background shadow-float dark:border dark:border-border dark:bg-[#262626] dark:text-white"
      >
        <textarea
          ref={field}
          dir="auto"
          rows={1}
          value={value}
          maxLength={2000}
          aria-label={tx('یادداشت', 'Note')}
          placeholder={tx('چه چیزی باید تغییر کند؟', 'What should change?')}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              onSave()
            } else if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              onCancel()
            } else if (
              event.altKey &&
              (event.key === 'ArrowUp' || event.key === 'ArrowDown')
            ) {
              event.preventDefault()
              onRetarget(event.key === 'ArrowUp' ? 'up' : 'down')
            }
          }}
          className="max-h-[88px] min-h-[22px] flex-1 resize-none self-center bg-transparent text-sm leading-[22px] text-current outline-none [field-sizing:content] placeholder:text-current placeholder:opacity-55"
        />
        <button
          type="button"
          aria-label={tx('ثبت یادداشت', 'Add note')}
          onClick={onSave}
          className="press flex size-7 shrink-0 items-center justify-center rounded-full bg-background text-foreground"
        >
          <Icon name="check" size={16} />
        </button>
      </m.div>
    </div>
  )
}
