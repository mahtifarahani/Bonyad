import type { PointerEvent } from 'react'

// Keep pointer coordinates out of React state. Only the surface under the
// pointer needs to repaint, even on a high refresh rate display.
export function trackPointer(event: PointerEvent<HTMLElement>) {
  if (
    event.pointerType === 'touch' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const surface = event.currentTarget
  const rect = surface.getBoundingClientRect()
  const x = (event.clientX - rect.x) / rect.width
  const y = (event.clientY - rect.y) / rect.height
  surface.style.setProperty('--pointer-x', String(x))
  surface.style.setProperty('--pointer-y', String(y))
}
