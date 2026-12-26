import { type ReactNode, useEffect, useId, useRef, useState } from 'react'

import { Alert, AlertDescription } from '@bonyad/ui/alert'
import { type AnyFormApi, useStore } from '@tanstack/react-form'
import { useHotkey } from '@tanstack/react-hotkeys'

import {
  markErrorHandled,
  ravandHotkeys,
  useErrors,
  useRavandStrings,
} from '../../../app'
import { formContext, useFormContext } from '../../formContext'
import { focusFirstInvalid } from './focusFirstInvalid'
import { FormElementIdContext } from './formElementId'

export interface FormProps {
  /** The form from `useAppForm`. */
  form: AnyFormApi
  children: ReactNode
  /** Replaces the default stack (`flex flex-col gap-6`). */
  className?: string
}

/**
 * The `<form>` element of a Ravand form. Works in a page, a dialog, a drawer, or with no router
 * at all. It:
 * - provides the form to `form.SubmitButton` and other form components;
 * - submits through TanStack Form;
 * - maps an error thrown from `onSubmit` through the app's errors adapter: field errors go onto
 *   their fields (and clear when the user fixes them); anything else becomes an alert at the top;
 * - after a failed submit, focuses the first invalid field and scrolls to it (or to the alert);
 * - submits on `Mod+S` or `Mod+Enter` (`ravandHotkeys.submitForm`) while focus is inside it, even
 *   in a text field, so two forms on one page never both submit.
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
  const t = useRavandStrings()
  const id = useId()
  const ref = useRef<HTMLFormElement>(null)
  // requestSubmit, like the submit button: the same `onSubmit` path.
  useHotkey(ravandHotkeys.submitForm, () => ref.current?.requestSubmit(), {
    target: ref,
    meta: { name: t.submitForm, group: t.shortcutsForm },
  })
  // Counts failed submits. The effect runs once the errors are on the page.
  const [failures, setFailures] = useState(0)
  useEffect(() => {
    if (failures && ref.current) focusFirstInvalid(ref.current)
  }, [failures])
  const submit = async () => {
    try {
      await form.handleSubmit()
      if (!form.state.isValid) setFailures((n) => n + 1)
    } catch (error) {
      // Shown here (on fields or as the alert), so createQueryClient doesn't toast it too.
      markErrorHandled(error)
      const fields = errors.toFieldErrors(error)
      const hasFieldErrors = Boolean(fields && Object.keys(fields).length > 0)
      form.setErrorMap({
        onServer: {
          form: hasFieldErrors ? undefined : errors.toMessage(error),
          fields: hasFieldErrors ? fields! : {},
        },
      })
      setFailures((n) => n + 1)
    }
  }

  return (
    <formContext.Provider value={form}>
      <FormElementIdContext value={id}>
        <form
          ref={ref}
          id={id}
          noValidate
          className={className ?? 'flex flex-col gap-6'}
          onSubmit={(e) => {
            e.preventDefault()
            // React events pass through portals: a form in a dialog opened inside this one must not
            // submit both.
            e.stopPropagation()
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
