'use client'

import { useRef } from 'react'

/**
 * Focus for a field that moves into its phone drawer and back (`Autocomplete`, `TokenInput`): on the
 * way back to the page it loses its focus. Give `change` and `complete` what `onOpenChange` and
 * `onOpenChangeComplete` report. A person who left with Tab keeps the control they went to.
 */
export function useDrawerFocus(drawer: boolean, focus: () => void) {
  const leftWithTab = useRef(false)
  const returning = useRef(false)

  return {
    change(open: boolean, reason: string) {
      returning.current = !open && drawer
      leftWithTab.current = reason === 'focus-out'
    },
    complete(open: boolean) {
      if (open || !returning.current) return
      const lost = document.activeElement === document.body
      if (lost || !leftWithTab.current) focus()
      returning.current = false
    },
    /** Whether the focus that arrives now is the one that the closed drawer gives back. */
    isReturning: () => returning.current,
  }
}
