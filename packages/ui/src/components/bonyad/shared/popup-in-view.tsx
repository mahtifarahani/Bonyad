'use client'

import { useEffect, useRef, useState } from 'react'

/** The space a popup keeps from the window's edges, in px: UI SDK's `collisionPadding`. */
const EDGE = 8

type Place = { side: 'top' | 'bottom'; sideOffset: number }

/**
 * Keeps a tall popup inside a short window. UI SDK puts a popup above or below its trigger and leaves
 * it there when neither side has room for it: a calendar under a button in the middle of a small
 * window lost its last weeks. Then this moves it over the trigger, just as far as it needs. Spread
 * `place` on the content after its own `side` and `sideOffset`, and put `probe` in it.
 */
export function usePopupInView(side: string, sideOffset: number, off = false) {
  const [place, setPlace] = useState<Place>()
  const active = !off && (side === 'bottom' || side === 'top')
  return {
    place: active ? place : undefined,
    probe: active && <Probe sideOffset={sideOffset} onPlace={setPlace} />,
  }
}

function Probe({
  sideOffset,
  onPlace,
}: {
  sideOffset: number
  onPlace: (next: (current?: Place) => Place | undefined) => void
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const popup = ref.current?.parentElement
    if (!popup || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const next = placeOf(popup, sideOffset)
      onPlace((now) =>
        now?.side === next?.side && now?.sideOffset === next?.sideOffset
          ? now
          : next,
      )
    }
    const onScroll = (event: Event) => {
      if (!(event.target instanceof Node && popup.contains(event.target)))
        measure()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(popup)
    // UI SDK follows a trigger that moves without a scroll, as when a message shows above it.
    const moves = new MutationObserver(measure)
    moves.observe(popup, { attributes: true, attributeFilter: ['style'] })
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, {
      capture: true,
      passive: true,
    })
    return () => {
      observer.disconnect()
      moves.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [sideOffset, onPlace])
  return <span ref={ref} hidden data-slot="popup-probe" />
}

/** Where a popup goes that fits on neither side of its trigger; nothing when it fits. */
function placeOf(popup: HTMLElement, sideOffset: number): Place | undefined {
  const trigger = popup.id
    ? popup.ownerDocument.querySelector(`[aria-controls="${popup.id}"]`)
    : null
  if (!trigger) return undefined
  const { top, bottom } = trigger.getBoundingClientRect()
  const height = popup.offsetHeight
  const above = top - sideOffset - EDGE
  const below =
    document.documentElement.clientHeight - EDGE - bottom - sideOffset
  const room = Math.max(above, below)
  if (height <= room) return undefined
  return {
    side: below >= above ? 'bottom' : 'top',
    sideOffset: sideOffset - Math.ceil(height - room),
  }
}
