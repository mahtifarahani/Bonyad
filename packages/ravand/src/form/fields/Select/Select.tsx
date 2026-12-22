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

export interface SelectProps extends FieldOptions {
  /** Value → label, e.g. `{ paid: 'پرداخت‌شده', pending: 'در انتظار' }`. */
  options: Record<string, string>
  placeholder?: string
  disabled?: boolean
}

/**
 * shadcn `Select` over fixed options → `string`, `undefined` when nothing is picked. For a long
 * list use `Combobox`.
 *
 * @example
 * <form.AppField name="status">
 *   {(field) => <field.Select label="وضعیت" options={ORDER_STATUS_LABELS} />}
 * </form.AppField>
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
  const field = useFieldProps<string | undefined>({
    label,
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiSelect
        name={field.name}
        items={options}
        value={field.value ?? null}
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
            {Object.entries(options).map(([value, text]) => (
              <SelectItem key={value} value={value}>
                {text}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </UiSelect>
    </FieldFrame>
  )
}
