'use client'

import type { ComponentProps } from 'react'

import { TokenInput as UiTokenInput } from '@bonyad/ui/token-input'
import { useStore } from '@tanstack/react-form'

import { useFieldContext } from '../../formContext'
import {
  joinDescribedBy,
  useFieldProps,
} from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type TokenInputProps = Bound<ComponentProps<typeof UiTokenInput>> &
  FieldOptions

/**
 * `TokenInput` as a form field → `string[]`: tags, emails or codes typed or pasted as chips. A token
 * that `isInvalid` stays in the value, so let the form's schema reject it too; the first error of an
 * item shows under the field. For choices from a
 * list only use `field.Combobox` with `multiple`.
 *
 * @example
 * // schema: recipients: z.array(z.email('یکی از ایمیل‌ها درست نیست')).min(1, 'یک گیرنده بنویسید')
 * <form.AppField name="recipients">
 *   {(field) => (
 *     <field.TokenInput
 *       label="گیرنده‌ها"
 *       dir="ltr"
 *       isInvalid={(email) => !z.email().safeParse(email).success}
 *     />
 *   )}
 * </form.AppField>
 */
export function TokenInput({
  label,
  description,
  required,
  ...props
}: TokenInputProps) {
  const own = useFieldProps<string[]>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: [],
  })
  const itemError = useItemError()
  const errorMessage = own.errorMessage ?? itemError
  const invalid = errorMessage !== undefined
  const field = {
    ...own,
    errorMessage,
    invalid,
    describedBy: joinDescribedBy(
      own.id,
      Boolean(description),
      invalid,
      props['aria-describedby'],
    ),
  }
  return (
    <FieldFrame field={field} description={description}>
      <UiTokenInput
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? []}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}

/** A schema of the items (`z.array(z.email())`) puts its error on `recipients[1]`, not on the field. */
function useItemError(): string | undefined {
  const field = useFieldContext<string[]>()
  const error = useStore(
    field.form.store,
    (state) =>
      Object.entries(
        state.fieldMeta as Record<string, { errors: unknown[] }>,
      ).find(
        ([name, meta]) =>
          name.startsWith(`${field.name}[`) && meta.errors.length > 0,
      )?.[1].errors[0],
  )
  const shown =
    field.state.meta.isTouched || field.form.state.submissionAttempts > 0
  if (!shown || error == null) return undefined
  return typeof error === 'string'
    ? error
    : String((error as { message?: unknown }).message ?? error)
}
