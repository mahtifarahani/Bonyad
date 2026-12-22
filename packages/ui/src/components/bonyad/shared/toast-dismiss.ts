/** What `Dialog`, `Sheet` and `Drawer` tell `onOpenChange` about a change. */
type OpenChangeDetails = { reason: string; event: Event; cancel: () => void }

/**
 * Wraps an overlay's `onOpenChange`: a click on a toast, or focus moving into one, is not a click
 * outside, so the overlay stays open while the visitor uses the toast's action.
 */
export function ignoreToastDismiss<Details extends OpenChangeDetails>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  return (open: boolean, details: Details) => {
    if (!open && isInToast(details)) details.cancel()
    else onOpenChange?.(open, details)
  }
}

function isInToast({ reason, event }: OpenChangeDetails): boolean {
  const target =
    reason === 'outside-press'
      ? event.target
      : reason === 'focus-out' && event instanceof FocusEvent
        ? event.relatedTarget
        : null
  return target instanceof Element && !!target.closest('[data-sonner-toaster]')
}
