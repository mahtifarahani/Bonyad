'use client'

import { bindPersistentLayer } from '@ui-sdk/core'
import { useEffect, useRef } from 'react'

/**
 * For the element around Sonner: a `popover="manual"` that is displayed even while it is closed.
 * It stays usable over every overlay, and joins the browser's top layer only while it has toasts.
 * An empty one there would cost every page: `showPopover` makes the browser style the whole page at
 * once, on load and again each time an overlay opens under it.
 */
export function useToastLayer() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const layer = ref.current
    if (!layer) return
    let onTop = false
    const update = () => {
      const hasToasts = layer.querySelector('[data-sonner-toaster]') !== null
      if (hasToasts === onTop) return
      onTop = hasToasts
      if (hasToasts) layer.showPopover?.()
      else layer.hidePopover?.()
    }
    // It runs before the paint that would show the first toast.
    const toasts = new MutationObserver(update)
    toasts.observe(layer, { childList: true, subtree: true })
    update()
    const release = bindPersistentLayer(layer)
    return () => {
      toasts.disconnect()
      release()
      if (onTop) layer.hidePopover?.()
    }
  }, [])
  return ref
}
