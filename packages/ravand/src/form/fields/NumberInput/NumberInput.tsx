'use client'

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
 *
 * @example
 * // Required, but empty at first: `undefined` in the form's type only, never a cast
 * // schema: const itemSchema = z.object({ title: z.string().min(1), qty: z.number() })
 * // type ItemForm = Omit<z.input<typeof itemSchema>, 'qty'> & { qty: number | undefined }
 * // const emptyItem: ItemForm = { title: '', qty: undefined }
 * const form = useAppForm({
 *   defaultValues: emptyItem,
 *   validators: { onChange: itemSchema },
 *   onSubmit: ({ value }) => save.mutateAsync(itemSchema.parse(value)),
 * })
 */
export function NumberInput({
  label,
  description,
  required,
  ...props
}: NumberInputProps) {
  const field = useFieldProps<number | undefined>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiNumberInput
        clamp={false}
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value ?? undefined)}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
