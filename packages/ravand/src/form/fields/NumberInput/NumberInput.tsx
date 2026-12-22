import type { ComponentProps } from 'react'

import { NumberInput as UiNumberInput } from '@bonyad/ui/number-input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type NumberInputProps = Bound<ComponentProps<typeof UiNumberInput>> &
  FieldOptions

/**
 * `NumberInput` (Persian digits accepted) as a form field → `number`, `null` when empty.
 * `grouping`, `decimal`, `min`, `max`, `step` and `locale` go to the input.
 *
 * @example
 * <form.AppField name="qty">{(field) => <field.NumberInput label="تعداد" />}</form.AppField>
 */
export function NumberInput({
  label,
  description,
  required,
  ...props
}: NumberInputProps) {
  const field = useFieldProps<number | null>({
    label,
    required,
    emptyValue: null,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiNumberInput
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? null}
        onValueChange={field.onChange}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
      />
    </FieldFrame>
  )
}
