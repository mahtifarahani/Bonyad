type OpenChange = {
  reason: string
  event?: Event
  cancel: () => void
  canceled: boolean
}

/** Ways in which a press beside an overlay closes it: directly, or by taking the focus or the caret. */
const BY_PRESS = new Set(['outside-press', 'focus-out', 'caret-move'])

/** The press that is going on, from the finger or button going down until its click. */
let press: { closed: boolean } | undefined
let watching = false

/** Listens on the window, so that it knows of a press before any overlay does. */
function watchPresses() {
  if (watching || typeof window === 'undefined') return
  watching = true
  const on = (type: string, listener: () => void) =>
    window.addEventListener(type, listener, { capture: true, passive: true })
  const end = () => {
    press = undefined
  }
  on('pointerdown', () => {
    press = { closed: false }
  })
  on('click', () => {
    const ended = press
    setTimeout(() => {
      if (press === ended) end()
    })
  })
  on('pointercancel', end)
  on('keydown', end)
}

/** Presses that have already closed an overlay, for a click without a pointer. */
const spent = new WeakSet<Event>()

/**
 * An `onOpenChange` with which one press outside closes one overlay, the top one. UI SDK tells every
 * open layer about the press, from the top down, and only a modal popup keeps it from the dialog
 * below: a press on a form dialog's backdrop closed an open date picker and the form with it. A press
 * also takes the focus or the caret before its click, which already closes a list that follows it
 * (`TriggerMenu`).
 */
export function closeTopOnly<Details extends OpenChange>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  watchPresses()
  return (open: boolean, details: Details) => {
    const { reason, event } = details
    if (!open && reason === 'outside-press') {
      if (press?.closed || (event && spent.has(event))) return details.cancel()
      // Before the app is asked: when it keeps this overlay open, the ones below stay open too.
      if (event) spent.add(event)
      if (press) press.closed = true
    }
    onOpenChange?.(open, details)
    if (!open && press && !details.canceled && BY_PRESS.has(reason))
      press.closed = true
  }
}
