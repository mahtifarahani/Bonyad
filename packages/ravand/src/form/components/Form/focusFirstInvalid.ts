'use client'

const FOCUSABLE =
  'input:not([type="hidden"]):not([aria-hidden="true"]), button, select, textarea, [tabindex="0"]'

/**
 * Moves the user to what a failed submit is about: the first invalid field, with its label in view,
 * or else the form's own alert.
 */
export function focusFirstInvalid(form: HTMLFormElement) {
  // A group (radios, chips) carries aria-invalid itself; its first control takes the focus.
  const invalid = form.querySelector<HTMLElement>('[aria-invalid="true"]')
  if (!invalid) {
    form
      .querySelector('[data-slot="alert"]')
      ?.scrollIntoView?.({ block: 'nearest' })
    return
  }
  const control = invalid.matches(FOCUSABLE)
    ? invalid
    : invalid.querySelector<HTMLElement>(FOCUSABLE)
  control?.focus({ preventScroll: true })
  const field = invalid.closest('[data-slot="field-set"], [data-slot="field"]')
  ;(field ?? invalid).scrollIntoView?.({ block: 'nearest' })
}
