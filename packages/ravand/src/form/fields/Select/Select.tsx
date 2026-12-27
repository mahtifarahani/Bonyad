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
 * @example
 * <form.AppField name="status">
 *   {(field) => <field.Select label="وضعیت" options={ORDER_STATUS_LABELS} />}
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
  agent,
  options,
  placeholder,
  disabled,
}: SelectProps) {
  const t = useRavandStrings()
  const list = toOptionList(options)
  const field = useFieldProps<string | undefined>({
    label,
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description} agent={agent}>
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
