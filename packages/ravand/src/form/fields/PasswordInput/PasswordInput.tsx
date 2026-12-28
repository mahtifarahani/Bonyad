'use client'

import type { ComponentProps } from 'react'

import { PasswordInput as UiPasswordInput } from '@bonyad/ui/password-input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type PasswordInputProps = Bound<ComponentProps<typeof UiPasswordInput>> &
  FieldOptions

/**
 * `PasswordInput` (with its show/hide toggle) as a form field → `string`.
 *
 * @example
 * <form.AppField name="password">
 *   {(field) => <field.PasswordInput label="رمز عبور" autoComplete="new-password" />}
 * </form.AppField>
 */
export function PasswordInput({
  label,
  description,
  required,
  ...props
}: PasswordInputProps) {
  const field = useFieldProps<string>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: '',
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiPasswordInput
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? ''}
        onChange={(e) => field.onChange(e.target.value)}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
