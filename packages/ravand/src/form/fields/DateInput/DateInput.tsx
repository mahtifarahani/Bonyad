import type { ComponentProps } from 'react'

import { DateInput as UiDateInput } from '@bonyad/ui/date-input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type DateInputProps = Bound<ComponentProps<typeof UiDateInput>> &
  FieldOptions

/**
 * `DateInput`, a date typed part by part, as a form field → ISO date `"yyyy-MM-dd"`, `''` until every
 * part is filled. Jalali in a Persian panel; the value is the same. To pick from a calendar use
 * `field.DatePicker`.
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
  const field = useFieldProps<string>({ label, required, emptyValue: '' })
  return (
    <FieldFrame field={field} description={description}>
      <UiDateInput
        {...props}
        id={field.id}
        name={field.name}
        value={field.value || null}
        onValueChange={(value) => field.onChange(value ?? '')}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
      />
    </FieldFrame>
  )
}
