const TOAST_LAYER = '[data-bonyad-toast-layer]'

type ChangeDetails = { reason: string; event?: Event; cancel: () => void }

/** Keep Sonner above popups, including those that opened after the toaster mounted. */
export function raiseToastLayer(layer: HTMLElement) {
  if (!layer.showPopover) return

  layer.showPopover()
  const onToggle = (event: Event) => {
    if (!(event instanceof ToggleEvent) || event.newState !== 'open') return
    if (!(event.target instanceof Element) || event.target.matches(TOAST_LAYER))
      return
    if (!event.target.matches(':popover-open, dialog[open]')) return

    layer.hidePopover()
    layer.showPopover()
  }
  document.addEventListener('toggle', onToggle, true)
  return () => document.removeEventListener('toggle', onToggle, true)
}

/** Include Sonner among the elements that a modal popup leaves interactive. */
export function keepToastInteractive(
  elements?: (Element | string)[] | (() => Element[]),
): (Element | string)[] | (() => Element[]) {
  if (typeof elements !== 'function') return [TOAST_LAYER, ...(elements ?? [])]
  return () => [...document.querySelectorAll(TOAST_LAYER), ...elements()]
}

export function isToastDismiss({ reason, event }: ChangeDetails): boolean {
  const target =
    reason === 'outside-press'
      ? event?.target
      : reason === 'focus-out' && event instanceof FocusEvent
        ? event.type === 'focusin'
          ? event.target
          : event.relatedTarget
        : null
  return target instanceof Element && !!target.closest(TOAST_LAYER)
}

/** Ignore outside presses and focus transitions caused by a toast action. */
export function ignoreToastDismiss<Details extends ChangeDetails>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  return (open: boolean, details: Details) => {
    if (!open && isToastDismiss(details)) details.cancel()
    else onOpenChange?.(open, details)
  }
}
