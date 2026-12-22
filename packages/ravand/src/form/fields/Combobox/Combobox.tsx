import {
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  Combobox as UiCombobox,
  useComboboxAnchor,
} from '@bonyad/ui/combobox'

import { useRavandStrings } from '../../../app'
import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { FieldFrame, type FieldOptions } from '../FieldFrame'

export interface ComboboxProps extends FieldOptions {
  /** Value → label, e.g. `{ teh: 'تهران', shz: 'شیراز' }`. */
  options: Record<string, string>
  /** Pick several values, shown as chips; the value is then `string[]`. */
  multiple?: boolean
  placeholder?: string
  disabled?: boolean
}

/**
 * shadcn `Combobox`: a searchable list of fixed options → `string` (`undefined` when empty), or
 * `string[]` with `multiple`. For options from the server use `AsyncCombobox`.
 *
 * @example
 * <form.AppField name="cities">
 *   {(field) => <field.Combobox label="شهرها" options={CITY_LABELS} multiple />}
 * </form.AppField>
 */
export function Combobox({
  label,
  description,
  required,
  options,
  multiple = false,
  placeholder,
  disabled,
}: ComboboxProps) {
  const t = useRavandStrings()
  const field = useFieldProps<string | string[] | undefined>({
    label,
    required,
    emptyValue: multiple ? [] : undefined,
  })
  const anchor = useComboboxAnchor()
  const invalid = field.invalid || undefined
  const list = (
    <ComboboxContent anchor={multiple ? anchor : undefined}>
      <ComboboxEmpty>{t.noMatches}</ComboboxEmpty>
      <ComboboxList>
        {(value: string) => (
          <ComboboxItem key={value} value={value}>
            {options[value]}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  )
  const common = {
    name: field.name,
    items: Object.keys(options),
    itemToStringLabel: (value: string) => options[value] ?? value,
    disabled,
    onOpenChange: (open: boolean) => !open && field.onBlur(),
  }

  if (multiple) {
    const selected = Array.isArray(field.value) ? field.value : []
    return (
      <FieldFrame field={field} description={description}>
        <UiCombobox
          {...common}
          multiple
          value={selected}
          onValueChange={(next: string[]) => field.onChange(next)}
        >
          <ComboboxChips ref={anchor} aria-invalid={invalid}>
            <ComboboxValue>
              {(chosen: string[]) =>
                chosen.map((value) => (
                  <ComboboxChip key={value}>
                    {options[value] ?? value}
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxChipsInput
              id={field.id}
              placeholder={
                selected.length
                  ? undefined
                  : (placeholder ?? t.selectPlaceholder)
              }
              aria-invalid={invalid}
            />
          </ComboboxChips>
          {list}
        </UiCombobox>
      </FieldFrame>
    )
  }

  return (
    <FieldFrame field={field} description={description}>
      <UiCombobox
        {...common}
        value={typeof field.value === 'string' ? field.value : null}
        onValueChange={(next: string | null) =>
          field.onChange(next ?? undefined)
        }
      >
        <ComboboxInput
          id={field.id}
          placeholder={placeholder ?? t.selectPlaceholder}
          aria-invalid={invalid}
        />
        {list}
      </UiCombobox>
    </FieldFrame>
  )
}
