'use client'

import { type ReactNode, use, useEffect, useId, useRef, useState } from 'react'

import { Alert, AlertDescription } from '@bonyad/ui/alert'
import { type AnyFormApi, useStore } from '@tanstack/react-form'
import { useHotkey } from '@tanstack/react-hotkeys'

import {
  markErrorHandled,
  ravandHotkeys,
  useErrors,
  useRavandStrings,
} from '../../../app'
import { FormDirtyContext } from '../../../dialog/FormDialog/formDirtyContext'
import { getFieldLabel } from '../../fields/fieldLabels'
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

interface HiddenFieldError {
  name: string
  label?: string
  message: string
}

const isDev =
  typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production'

function toErrorMessage(error: unknown): string {
  return typeof error === 'string'
    ? error
    : String((error as { message?: unknown } | null)?.message ?? error)
}

function getHiddenFieldErrors(
  form: AnyFormApi,
  fieldMeta: Record<string, { errors?: unknown[] } | undefined>,
  serverHidden: Record<string, string>,
): HiddenFieldError[] {
  const result: HiddenFieldError[] = []
  const seen = new Set<string>()

  for (const [name, meta] of Object.entries(fieldMeta)) {
    const first = meta?.errors?.[0]
    if (first == null) continue
    if (form.fieldInfo[name]?.instance) continue
    seen.add(name)
    result.push({
      name,
      label: getFieldLabel(form, name),
      message: toErrorMessage(first),
    })
  }

  for (const [name, message] of Object.entries(serverHidden)) {
    // With meta, the form itself knows whether the error is still there: fixed ones are not shown.
    if (seen.has(name) || fieldMeta[name]) continue
    result.push({
      name,
      label: getFieldLabel(form, name),
      message,
    })
  }

  return result
}

/**
 * The `<form>` element of a Ravand form. Works in a page, a dialog, a drawer, or with no router
 * at all. It:
 * - provides the form to `form.SubmitButton` and other form components;
 * - submits through TanStack Form;
 * - maps an error thrown from `onSubmit` through the app's errors adapter: field errors go onto
 *   their fields (and clear when the user fixes them); anything else becomes an alert at the top;
 * - shows errors for fields not currently on screen in the form alert (with the field's label when
 *   known, or a general sentence otherwise, and logs the field name in development);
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
  const reportFormDirty = use(FormDirtyContext)
  // requestSubmit, like the submit button: the same `onSubmit` path.
  useHotkey(ravandHotkeys.submitForm, () => ref.current?.requestSubmit(), {
    target: ref,
    enabled: () => !form.state.isSubmitting,
    meta: { name: t.submitForm, group: t.shortcutsForm },
  })
  // Server field errors whose field is not mounted on screen.
  const [hiddenServerErrors, setHiddenServerErrors] = useState<
    Record<string, string>
  >({})
  // Counts failed submits. The effect runs once the errors are on the page.
  const [failures, setFailures] = useState(0)
  useEffect(() => {
    if (failures && ref.current) focusFirstInvalid(ref.current)
  }, [failures])

  const warnHidden = (serverHidden: Record<string, string>) => {
    if (!isDev) return
    const hidden = getHiddenFieldErrors(
      form,
      form.state.fieldMeta as Record<
        string,
        { errors?: unknown[] } | undefined
      >,
      serverHidden,
    )
    if (hidden.length > 0) {
      console.warn(
        `[ravand/Form] Submit failed with errors on fields not on screen: ${hidden
          .map((e) => `${e.name} (${e.message})`)
          .join(', ')}`,
      )
    }
  }

  const submit = async () => {
    if (form.state.isSubmitting) return
    setHiddenServerErrors({})
    try {
      await form.handleSubmit()
      if (!form.state.isValid) {
        warnHidden({})
        setFailures((n) => n + 1)
      }
    } catch (error) {
      // Shown here (on fields or as the alert), so createQueryClient doesn't toast it too.
      markErrorHandled(error)
      const fields = errors.toFieldErrors(error)
      const hasFieldErrors = Boolean(fields && Object.keys(fields).length > 0)
      const hiddenFields: Record<string, string> = {}
      if (fields) {
        for (const [name, message] of Object.entries(fields)) {
          if (!form.fieldInfo[name]?.instance) hiddenFields[name] = message
        }
      }
      setHiddenServerErrors(hiddenFields)
      // Keep every field error in onServer.fields so stepped forms can detect an error on an
      // earlier step and jump to it; if it stays unmounted, FormError shows it in the alert.
      form.setErrorMap({
        onServer: {
          form: hasFieldErrors ? undefined : errors.toMessage(error),
          fields: hasFieldErrors ? fields! : {},
        },
      })
      warnHidden(hiddenFields)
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
          <FormError hiddenServerErrors={hiddenServerErrors} />
          {reportFormDirty && (
            <FormDirtyBridge form={form} report={reportFormDirty} />
          )}
          {children}
        </form>
      </FormElementIdContext>
    </formContext.Provider>
  )
}

function FormDirtyBridge({
  form,
  report,
}: {
  form: AnyFormApi
  report: (dirty: boolean | null) => void
}) {
  const isDirty = useStore(form.store, (s) => s.isDirty)
  useEffect(() => {
    report(isDirty)
  }, [report, isDirty])
  useEffect(() => () => report(null), [report])
  return null
}

function FormError({
  hiddenServerErrors,
}: {
  hiddenServerErrors: Record<string, string>
}) {
  const form = useFormContext()
  const t = useRavandStrings()
  const onServer = useStore(form.store, (s) => s.errorMap.onServer)
  const submissionAttempts = useStore(form.store, (s) => s.submissionAttempts)
  const hasHiddenServer = Object.keys(hiddenServerErrors).length > 0
  const hiddenSerialized = useStore(form.store, (s) => {
    if (s.submissionAttempts === 0 && !hasHiddenServer) return ''
    const hidden = getHiddenFieldErrors(
      form,
      s.fieldMeta as Record<string, { errors?: unknown[] } | undefined>,
      hiddenServerErrors,
    )
    if (hidden.length === 0) return ''
    const list: string[] = []
    let hasUnknown = false
    for (const item of hidden) {
      if (item.label) list.push(`${item.label}: ${item.message}`)
      else hasUnknown = true
    }
    if (hasUnknown) list.push(t.hiddenFieldError)
    return JSON.stringify(list)
  })

  const messages: string[] = []
  if (typeof onServer === 'string' && onServer) messages.push(onServer)
  if ((submissionAttempts > 0 || hasHiddenServer) && hiddenSerialized) {
    messages.push(...(JSON.parse(hiddenSerialized) as string[]))
  }

  if (messages.length === 0) return null
  return (
    <Alert variant="destructive">
      <AlertDescription>
        {messages.length === 1 ? (
          messages[0]
        ) : (
          <ul className="list-disc space-y-1 ps-4">
            {messages.map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        )}
      </AlertDescription>
    </Alert>
  )
}
