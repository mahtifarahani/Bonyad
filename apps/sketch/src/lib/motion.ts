import type { Transition } from 'motion/react'

import { useReducedMotion } from 'motion/react'
import { useEffect } from 'react'

export const EASE = { out: [0.23, 1, 0.32, 1] } as const
export const DUR = { fast: 0.15, exit: 0.1 } as const
export const SPRING = {
  brisk: { type: 'spring', visualDuration: 0.18, bounce: 0 },
  smooth: { type: 'spring', visualDuration: 0.3, bounce: 0 },
} as const
export const FADE = {
  in: { duration: DUR.fast, ease: EASE.out },
  out: { duration: DUR.exit, ease: EASE.out },
} as const
export const ENTER = {
  duration: 110,
  lift: 4,
  easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
} as const
export const STAGGER = { tools: 0.04, max: 8 } as const
export const INSTANT = { duration: 0 } as const

type Modality = 'pointer' | 'keyboard'
let modality: Modality = 'pointer'
let listeners = 0

function setModality(next: Modality) {
  modality = next
  document.documentElement.dataset.modality = next
}
function onPointer() {
  setModality('pointer')
}
function onKey(event: KeyboardEvent) {
  const activatesButton =
    (event.key === 'Enter' || event.key === ' ') &&
    event.target instanceof Element &&
    event.target.closest('button, [role="button"], [role="tab"]')
  // The first send changes the route once per chat, so it keeps its transition on Enter.
  const firstSend =
    event.key === 'Enter' &&
    !event.shiftKey &&
    !event.isComposing &&
    location.pathname === '/' &&
    event.target instanceof Element &&
    event.target.closest('[data-testid="composer"] textarea')
  setModality(activatesButton || firstSend ? 'pointer' : 'keyboard')
}

export function useInputModality(): Modality {
  useEffect(() => {
    if (listeners++ === 0) {
      setModality(modality)
      window.addEventListener('pointerdown', onPointer, true)
      window.addEventListener('keydown', onKey, true)
    }
    return () => {
      if (--listeners === 0) {
        window.removeEventListener('pointerdown', onPointer, true)
        window.removeEventListener('keydown', onKey, true)
      }
    }
  }, [])
  return modality
}

export function transitionFor(
  input: Modality,
  transition: Transition,
): Transition {
  return input === 'keyboard' ? INSTANT : transition
}

export function useTransitionFor(transition: Transition): Transition {
  return transitionFor(useInputModality(), transition)
}

export function usePresets() {
  const reduced = useReducedMotion()
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: FADE.in },
    exit: { opacity: 0, transition: FADE.out },
  }
  return {
    fade,
    fadeUp: {
      initial: {
        opacity: 0,
        ...(!reduced && { transform: 'translateY(6px)' }),
      },
      animate: {
        opacity: 1,
        ...(!reduced && { transform: 'none' }),
        transition: FADE.in,
      },
      exit: fade.exit,
    },
    pop: {
      initial: { opacity: 0, ...(!reduced && { transform: 'scale(0.94)' }) },
      animate: {
        opacity: 1,
        ...(!reduced && { transform: 'none' }),
        transition: SPRING.brisk,
      },
      exit: {
        opacity: 0,
        ...(!reduced && { transform: 'scale(0.94)' }),
        transition: FADE.out,
      },
    },
  }
}
