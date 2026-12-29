'use client'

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
import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { useLocale } from '@bonyad/ui/locale'

import { useRavandStrings } from '../../../app'
import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { FieldFrame, type FieldOptions } from '../FieldFrame'
import {
  pickedOf,
  type SelectOption,
  type SelectOptions,
  toOptionList,
} from '../options'

export interface ComboboxProps extends FieldOptions {
  /**
   * Value → label, e.g. `{ teh: 'تهران', shz: 'شیراز' }`, or a list of
   * `{ value, label, disabled }` (numeric ids, a disabled option).
   */
  options: SelectOptions
  /** Pick several values, shown as chips; the value is then `string[]`. */
  multiple?: boolean
  placeholder?: string
  disabled?: boolean
}

/**
 * shadcn `Combobox`: a searchable list of fixed options → `string` (`''` or `undefined` when empty), or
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
  const { locale } = useLocale()
  const optionList = [...toOptionList(options)]
  const byValue = new Map(optionList.map((option) => [option.value, option]))
  const labelOf = (value: string) => byValue.get(value)?.label ?? value
  const field = useFieldProps<string | string[] | undefined>({
    label,
    description,
    required,
    emptyValue: multiple ? [] : undefined,
  })
  const anchor = useComboboxAnchor()
  const invalid = field.invalid || undefined
  const list = (
    <ComboboxContent anchor={multiple ? anchor : undefined}>
      <ComboboxEmpty>{t.noMatches}</ComboboxEmpty>
      <ComboboxList>
        {(option: SelectOption) => (
          <ComboboxItem
            key={option.value}
            value={option.value}
            label={option.label}
            disabled={option.disabled}
          >
            {option.label}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  )
  const common = {
    name: field.name,
    items: optionList,
    itemToLabel: labelOf,
    filter: (item: { label: string }, query: string) => {
      const q = normalizeSearchText(query, locale)
      return !q || normalizeSearchText(item.label, locale).includes(q)
    },
    disabled,
    onOpenChange: (open: boolean) => !open && field.onBlur(),
  }

  if (multiple) {
    // No chips while the options load: they would show raw ids.
    const selected =
      Array.isArray(field.value) && optionList.length > 0 ? field.value : []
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
                  <ComboboxChip key={value} value={value}>
                    {labelOf(value)}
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
              aria-describedby={field.describedBy}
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
        value={
          Array.isArray(field.value) ? null : pickedOf(field.value, optionList)
        }
        onValueChange={(next: string | null) =>
          field.onChange(next ?? undefined)
        }
      >
        <ComboboxInput
          id={field.id}
          placeholder={placeholder ?? t.selectPlaceholder}
          aria-invalid={invalid}
          aria-describedby={field.describedBy}
        />
        {list}
      </UiCombobox>
    </FieldFrame>
  )
}
