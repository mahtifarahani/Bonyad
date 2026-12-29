'use client'

import type { ComponentProps } from 'react'

import { DateInput as UiDateInput } from '@bonyad/ui/date-input'

import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'
import { useTypedField } from '../useTypedField'

export type DateInputProps = Omit<
  Bound<ComponentProps<typeof UiDateInput>>,
  'onProblemChange'
> &
  FieldOptions

/**
 * `DateInput`, a date typed part by part, as a form field → ISO date `"yyyy-MM-dd"`, `''` until every
 * part is filled. Jalali in a Persian panel; the value is the same. To pick from a calendar use
 * `field.DatePicker`. A half-typed date, or one outside `min` and `max`, stops the submit with a message.
 *
 * @example
 * <form.AppField name="birthDate">
 *   {(field) => <field.DateInput label="تاریخ تولد" max="2026-12-27" />}
 * </form.AppField>
 */
export function DateInput({
  label,
  description,
  required,
  ...props
}: DateInputProps) {
  const field = useTypedField({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiDateInput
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
