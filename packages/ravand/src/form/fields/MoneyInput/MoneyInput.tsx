'use client'

import type { ComponentProps } from 'react'

import { MoneyInput as UiMoneyInput } from '@bonyad/ui/money-input'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type MoneyInputProps = Bound<ComponentProps<typeof UiMoneyInput>> &
  FieldOptions

/**
 * `MoneyInput` (grouped, in the panel's currency; «تومان» in Persian) as a form field → `number`,
 * `undefined` when empty. Outside Persian, set `currency` on `RavandProvider`, or here for one field.
 * `min` / `max` only stop the arrow keys: put the rule in the schema too, which reports a typed
 * amount outside it (the field sets
 * `clamp={false}`; pass `clamp` to change the amount on blur instead).
 *
 * @example
 * <form.AppField name="total">{(field) => <field.MoneyInput label="مبلغ" />}</form.AppField>
 * // A currency of its own:
 * <form.AppField name="price">{(field) => <field.MoneyInput label="Price" currency="USD" />}</form.AppField>
 *
 * @example
 * // Required, but empty at first: `undefined` in the form's type only, never a cast
 * // schema: const itemSchema = z.object({ title: z.string().min(1), price: z.number() })
 * // type ItemForm = Omit<z.input<typeof itemSchema>, 'price'> & { price: number | undefined }
 * // const emptyItem: ItemForm = { title: '', price: undefined }
 * const form = useAppForm({
 *   defaultValues: emptyItem,
 *   validators: { onChange: itemSchema },
 *   onSubmit: ({ value }) => save.mutateAsync(itemSchema.parse(value)),
 * })
 */
export function MoneyInput({
  label,
  description,
  required,
  ...props
}: MoneyInputProps) {
  const field = useFieldProps<number | undefined>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiMoneyInput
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
