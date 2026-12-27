type OpenChange = {
  reason: string
  event?: Event
  cancel: () => void
  canceled: boolean
}

/** Presses outside that have already closed an overlay. */
const spent = new WeakSet<Event>()
/** When the focus or the caret last left an overlay's field and closed it. */
let leftAt = -Infinity
/** A tap moves the focus and clicks within one task or two, in ms. No one tabs away and taps so fast. */
const SAME_TAP = 50

/**
 * An `onOpenChange` with which one press outside closes one overlay, the top one. UI SDK tells every
 * open layer about the press, from the top down, and only a modal popup keeps it from the dialog
 * below: a press on a form dialog's backdrop closed an open date picker and the form with it. A tap
 * takes the caret first, which already closes a list that follows it (`TriggerMenu`).
 */
export function closeTopOnly<Details extends OpenChange>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  return (open: boolean, details: Details) => {
    if (!open && details.reason === 'outside-press' && details.event) {
      if (spent.has(details.event) || performance.now() - leftAt < SAME_TAP)
        return details.cancel()
      spent.add(details.event)
    }
    onOpenChange?.(open, details)
    const left = ['focus-out', 'caret-move'].includes(details.reason)
    if (!open && left && !details.canceled) leftAt = performance.now()
  }
}
