import type { ComponentProps } from 'react'

import { DatePicker as UiDatePicker } from '@bonyad/ui/date-picker'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type DatePickerProps = Bound<ComponentProps<typeof UiDatePicker>> &
  FieldOptions

/**
 * The Jalali `DatePicker` as a form field → ISO date `"yyyy-MM-dd"`, `''` when empty.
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
  const field = useFieldProps<string>({ label, required })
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
      />
    </FieldFrame>
  )
}
