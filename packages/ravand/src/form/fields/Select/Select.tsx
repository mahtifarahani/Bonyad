'use client'

import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Select as UiSelect,
} from '@bonyad/ui/select'

import { useRavandStrings } from '../../../app'
import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { FieldFrame, type FieldOptions } from '../FieldFrame'
import { pickedOf, type SelectOptions, toOptionList } from '../options'

export interface SelectProps extends FieldOptions {
  /**
   * Value → label, e.g. `{ paid: 'پرداخت‌شده', pending: 'در انتظار' }`, or a list of
   * `{ value, label, disabled }` (numeric ids, a disabled option).
   */
  options: SelectOptions
  placeholder?: string
  disabled?: boolean
}

/**
 * shadcn `Select` over fixed options → `string`; `''` or `undefined` when nothing is picked. For a
 * long list use `Combobox`.
 *
 * The value is always a string, also for `{ 15: '15 minutes' }`: keep it a string in the form
 * (`z.enum(['15', '30'])`, `String(visit.minutes)` as the default) and send `Number(value.minutes)`.
 *
 * @example
 * <form.AppField name="status">
 *   {(field) => <field.Select label="وضعیت" options={ORDER_STATUS_LABELS} />}
 * </form.AppField>
 *
 * @example
 * // A number choice: a string in the form, a number for the server
 * // schema: minutes: z.enum(['15', '30', '60']); defaultValues: { minutes: String(visit.minutes) }
 * // onSubmit: ({ value }) => save.mutateAsync({ ...value, minutes: Number(value.minutes) })
 * <form.AppField name="minutes">
 *   {(field) => <field.Select label="Length" options={{ 15: '15 min', 30: '30 min', 60: '1 hour' }} />}
 * </form.AppField>
 *
 * @example
 * // Starts empty, required on submit: '' with z.string().min(1, …)
 * // schema: planId: z.string({ error: 'Choose a plan' }).min(1, 'Choose a plan')
 * // empty form: planId: ''
 * <form.AppField name="planId">{(field) => <field.Select label="Plan" options={plans} />}</form.AppField>
 */
export function Select({
  label,
  description,
  required,
  options,
  placeholder,
  disabled,
}: SelectProps) {
  const t = useRavandStrings()
  const list = toOptionList(options)
  const field = useFieldProps<string | undefined>({
    label,
    description,
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiSelect
        name={field.name}
        items={[...list]}
        value={pickedOf(field.value, list)}
        onValueChange={(value) =>
          field.onChange((value as string | null) ?? undefined)
        }
        onOpenChange={(open) => !open && field.onBlur()}
        disabled={disabled}
      >
        <SelectTrigger
          id={field.id}
          className="w-full"
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
        >
          <SelectValue placeholder={placeholder ?? t.selectPlaceholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {list.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </UiSelect>
    </FieldFrame>
  )
}
