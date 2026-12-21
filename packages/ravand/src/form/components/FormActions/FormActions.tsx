import { type ReactNode, use } from 'react'
import { createPortal } from 'react-dom'

import { cn } from 'tailwind-variants'

import { FormActionsTarget } from '../../../dialog'

export interface FormActionsProps {
  children: ReactNode
  /** Layout classes for the in-place row (ignored in a dialog footer). */
  className?: string
}

/**
 * The form's buttons. On a page they render in place, as a row; inside a `FormDialog` they move
 * into the dialog footer. The same form component therefore works in both places, with no form
 * ids: `form.SubmitButton` still submits its form from the footer.
 *
 * @example
 * <Form form={form}>
 *   <FieldGroup>…fields</FieldGroup>
 *   <FormActions>
 *     <form.SubmitButton>ذخیره</form.SubmitButton>
 *   </FormActions>
 * </Form>
 */
export function FormActions({ children, className }: FormActionsProps) {
  const target = use(FormActionsTarget)
  if (target === undefined) {
    return (
      <div
        data-slot="form-actions"
        className={cn('flex flex-wrap gap-2', className)}
      >
        {children}
      </div>
    )
  }
  return target ? createPortal(children, target) : null
}
