'use client'

import type { ComponentProps } from 'react'

import { TimeInput as UiTimeInput } from '@bonyad/ui/time-input'

import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'
import { useTypedField } from '../useTypedField'

export type TimeInputProps = Omit<
  Bound<ComponentProps<typeof UiTimeInput>>,
  'onProblemChange'
> &
  FieldOptions

/**
 * `TimeInput` as a form field → `"HH:mm"`, `''` until every part is filled. 24 or 12 hours by the
 * panel's language; the value is the same. A half-typed time, or one outside `min` and `max`, stops the
 * submit with a message.
 *
 * @example
 * <form.AppField name="opensAt">
 *   {(field) => <field.TimeInput label="ساعت شروع" />}
 * </form.AppField>
 */
export function TimeInput({
  label,
  description,
  required,
  ...props
}: TimeInputProps) {
  const field = useTypedField({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiTimeInput
        {...props}
        id={field.id}
        name={field.name}
        value={field.value || null}
        onValueChange={(value) => field.onChange(value ?? '')}
        onProblemChange={field.onProblemChange}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
