import type { ComponentProps } from 'react'

import { NumberInput as UiNumberInput } from '@bonyad/ui/number-input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type NumberInputProps = Bound<ComponentProps<typeof UiNumberInput>> &
  FieldOptions

/**
 * `NumberInput` (the panel's digits; Latin, Persian and Arabic ones accepted) as a form field → `number`, `undefined` when empty.
 * `grouping`, `decimal` (needed for a fractional `step`), `min`, `max`, `step` and `locale` go to the
 * input. `min` / `max` only stop the arrow keys: put the rule in the schema too, which reports a
 * typed value outside it (the field sets
 * `clamp={false}`; pass `clamp` to change the value on blur instead).
 *
 * @example
 * // schema: say it in your words; the default message for an empty field mentions `undefined`
 * qty: z.number({ error: 'تعداد را وارد کنید' })
 * // form
 * <form.AppField name="qty">{(field) => <field.NumberInput label="تعداد" />}</form.AppField>
 */
export function NumberInput({
  label,
  description,
  required,
  agent,
  ...props
}: NumberInputProps) {
  const field = useFieldProps<number | undefined>({
    label,
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description} agent={agent}>
      <UiNumberInput
        clamp={false}
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value ?? undefined)}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
      />
    </FieldFrame>
  )
}
