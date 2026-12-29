'use client'

import type { ComponentProps } from 'react'

import { Input as UiInput } from '@bonyad/ui/input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type InputProps = Bound<ComponentProps<typeof UiInput>> & FieldOptions

/**
 * shadcn `Input` as a form field → `string`. Other props go to the `Input`.
 *
 * @example
 * <form.AppField name="code">{(field) => <field.Input label="کد سفارش" dir="ltr" />}</form.AppField>
 */
export function Input({ label, description, required, ...props }: InputProps) {
  const field = useFieldProps<string>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: '',
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiInput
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
