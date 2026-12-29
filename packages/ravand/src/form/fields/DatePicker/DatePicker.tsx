'use client'

import type { ComponentProps } from 'react'

import { DatePicker as UiDatePicker } from '@bonyad/ui/date-picker'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type DatePickerProps = Bound<ComponentProps<typeof UiDatePicker>> &
  FieldOptions

/**
 * `DatePicker` as a form field → ISO date `"yyyy-MM-dd"`, `''` when empty. Jalali in a Persian
 * panel, Gregorian in an LTR one; the value is the same.
 *
 * @example
 * <form.AppField name="deliveryDate">
 *   {(field) => <field.DatePicker label="تاریخ تحویل" />}
 * </form.AppField>
 */
export function DatePicker({
  label,
  description,
  required,
  ...props
}: DatePickerProps) {
  const field = useFieldProps<string>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: '',
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiDatePicker
        {...props}
        id={field.id}
        name={field.name}
        value={field.value || null}
        onValueChange={(value) => {
          field.onChange(value ?? '')
          field.onBlur()
        }}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
