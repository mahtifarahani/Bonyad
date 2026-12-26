import type { ComponentProps } from 'react'

import { TimeInput as UiTimeInput } from '@bonyad/ui/time-input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type TimeInputProps = Bound<ComponentProps<typeof UiTimeInput>> &
  FieldOptions

/**
 * `TimeInput` as a form field → `"HH:mm"`, `''` until every part is filled. 24 or 12 hours by the
 * panel's language; the value is the same.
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
  const field = useFieldProps<string>({ label, required, emptyValue: '' })
  return (
    <FieldFrame field={field} description={description}>
      <UiTimeInput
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
