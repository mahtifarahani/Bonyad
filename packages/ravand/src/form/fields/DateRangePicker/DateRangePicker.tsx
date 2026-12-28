'use client'

import type { ComponentProps } from 'react'

import {
  DateRangePicker as UiDateRangePicker,
  type DateRangeValue,
} from '@bonyad/ui/date-range-picker'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type DateRangePickerProps = Bound<
  ComponentProps<typeof UiDateRangePicker>
> &
  FieldOptions

/**
 * `DateRangePicker` as a form field → `{ from, to? }` in ISO dates, `undefined` when empty. Jalali
 * in a Persian panel, Gregorian in an English one.
 *
 * @example
 * <form.AppField name="period">{(field) => <field.DateRangePicker label="بازه" />}</form.AppField>
 */
export function DateRangePicker({
  label,
  description,
  required,
  ...props
}: DateRangePickerProps) {
  const field = useFieldProps<DateRangeValue | undefined>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiDateRangePicker
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => {
          field.onChange(value ?? undefined)
          field.onBlur()
        }}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
