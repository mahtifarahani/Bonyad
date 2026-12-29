'use client'

import { useFieldContext } from '../../formContext'

/**
 * The current field's first error, once the user has touched the field or submitted the form.
 * Use it in your own field components.
 *
 * @example
 * const error = useFieldError()
 * {error && <FieldError>{error}</FieldError>}
 */
export function useFieldError(): string | undefined {
  const field = useFieldContext<unknown>()
  const error = field.state.meta.errors[0] as unknown
  const shown =
    field.state.meta.isTouched || field.form.state.submissionAttempts > 0
  if (!shown || error == null) return undefined
  return typeof error === 'string'
    ? error
    : String((error as { message?: unknown }).message ?? error)
}
