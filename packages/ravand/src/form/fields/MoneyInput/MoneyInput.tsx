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
 */
export function MoneyInput({
  label,
  description,
  required,
  agent,
  ...props
}: MoneyInputProps) {
  const field = useFieldProps<number | undefined>({
    label,
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description} agent={agent}>
      <UiMoneyInput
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
