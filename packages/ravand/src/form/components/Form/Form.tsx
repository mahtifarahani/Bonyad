import { type ReactNode, useId } from 'react'

import { Alert, AlertDescription } from '@bonyad/ui/alert'
import { type AnyFormApi, useStore } from '@tanstack/react-form'

import { markErrorHandled, useErrors } from '../../../app'
import { formContext, useFormContext } from '../../formContext'
import { FormElementIdContext } from './formElementId'

export interface FormProps {
  /** The form from `useAppForm`. */
  form: AnyFormApi
  children: ReactNode
  className?: string
}

/**
 * The `<form>` element of a Ravand form. Works in a page, a dialog, a drawer, or with no router
 * at all. It:
 * - provides the form to `form.SubmitButton` and other form components;
 * - submits through TanStack Form;
 * - maps an error thrown from `onSubmit` through the app's errors adapter: field errors go onto
 *   their fields (and clear when the user fixes them); anything else becomes an alert at the top.
 *
 * @example
 * <Form form={form}>
 *   <FieldGroup>
 *     <form.AppField name="title">{(field) => <field.Input label="عنوان" />}</form.AppField>
 *   </FieldGroup>
 *   <form.SubmitButton>ذخیره</form.SubmitButton>
 * </Form>
 */
export function Form({ form, children, className }: FormProps) {
  const errors = useErrors()
  const id = useId()
  const submit = async () => {
    try {
      await form.handleSubmit()
    } catch (error) {
      // Shown here (on fields or as the alert), so createQueryClient doesn't toast it too.
      markErrorHandled(error)
      const fields = errors.toFieldErrors(error)
      form.setErrorMap({
        onServer: {
          form: fields ? undefined : errors.toMessage(error),
          fields: fields ?? {},
        },
      })
    }
  }

  return (
    <formContext.Provider value={form}>
      <FormElementIdContext value={id}>
        <form
          id={id}
          noValidate
          className={className}
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          <FormError />
          {children}
        </form>
      </FormElementIdContext>
    </formContext.Provider>
  )
}

function FormError() {
  const form = useFormContext()
  const error = useStore(form.store, (s) => s.errorMap.onServer)
  if (!error || typeof error !== 'string') return null
  return (
    <Alert variant="destructive">
      <AlertDescription>{error}</AlertDescription>
    </Alert>
  )
}
