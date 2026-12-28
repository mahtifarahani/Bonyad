'use client'

import { type ReactNode, use } from 'react'
import { createPortal } from 'react-dom'

import { cn } from 'tailwind-variants'

import { FormActionsTarget } from '../../../dialog'

export interface FormActionsProps {
  children: ReactNode
  /**
   * Keeps the buttons of a long page form in view: on a phone as a bar on the bottom edge, in place
   * of `MainLayout`'s bottom navigation, and on a wide screen as a floating bar when the form has no
   * `Card` around it. In a `Card` they stay in view on a wide screen without it. Ignored inside a
   * `FormDialog` (which already has a fixed footer).
   */
  sticky?: boolean
  /** Layout classes for the in-place row (ignored in a dialog footer). */
  className?: string
}

// In a card, on every page alike: the card's own footer, edge to edge, with the buttons at its end.
// On a wide screen it stays in view while a long form scrolls (`--page-padding` is `MainLayout`'s, so
// nothing shows under it).
const cardClass = [
  'in-data-[slot=card-content]:-mx-(--card-spacing) in-data-[slot=card-content]:-mb-(--card-spacing) in-data-[slot=card-content]:justify-end in-data-[slot=card-content]:border-t in-data-[slot=card-content]:bg-card in-data-[slot=card-content]:px-(--card-spacing) in-data-[slot=card-content]:py-3 max-md:in-data-[slot=card-content]:*:flex-1',
  'md:in-data-[slot=card-content]:sticky md:in-data-[slot=card-content]:z-10 md:in-data-[slot=card-content]:bottom-[calc(var(--page-padding,0px)*-1)]',
]

const stickyClass = [
  // On a phone: a plain bar on the bottom edge. `MainLayout` hides its bottom navigation and
  // leaves room for the bar meanwhile.
  'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:bg-card max-md:px-4 max-md:pt-3 max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] max-md:*:flex-1',
  // Wider: a card that floats over the form, a little wider than it, so their edges don't collide.
  'md:sticky md:-bottom-3 md:z-10 md:-mx-2 md:w-[calc(100%+1rem)] md:items-center md:justify-end md:rounded-2xl md:border md:bg-card md:p-2 md:shadow-md',
  // In a card it stays that card's footer.
  'max-md:in-data-[slot=card-content]:m-0 md:in-data-[slot=card-content]:-mx-(--card-spacing) md:in-data-[slot=card-content]:px-(--card-spacing) md:in-data-[slot=card-content]:py-3 md:in-data-[slot=card-content]:w-[calc(100%+2*var(--card-spacing))] md:in-data-[slot=card-content]:rounded-none md:in-data-[slot=card-content]:border-x-0 md:in-data-[slot=card-content]:border-b-0 md:in-data-[slot=card-content]:shadow-none',
]

/**
 * The form's buttons: Cancel, then Save. On a page they are the footer of the `Card` around the form
 * (a plain row when there is none); inside a `FormDialog` they move into the dialog footer. The same
 * form component therefore works in both places, with no form ids: `form.SubmitButton` still submits
 * its form from the footer.
 *
 * @example
 * <Form form={form}>
 *   <FieldGroup>…fields</FieldGroup>
 *   <FormActions>
 *     <form.SubmitButton>ذخیره</form.SubmitButton>
 *   </FormActions>
 * </Form>
 *
 * @example
 * // A form longer than the screen: keeps the buttons in view on a solid card surface.
 * <FormActions sticky>
 *   <form.SubmitButton>ذخیره</form.SubmitButton>
 * </FormActions>
 */
export function FormActions({
  children,
  sticky = false,
  className,
}: FormActionsProps) {
  const target = use(FormActionsTarget)
  if (target === undefined) {
    return (
      <div
        data-slot="form-actions"
        data-sticky={sticky || undefined}
        className={cn(
          'flex flex-wrap gap-2',
          cardClass,
          sticky && stickyClass,
          className,
        )}
      >
        {children}
      </div>
    )
  }
  return target ? createPortal(children, target) : null
}
