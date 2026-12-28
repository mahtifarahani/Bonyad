'use client'

import type { FocusEvent } from 'react'

import { ListboxItem, Listbox as UiListbox } from '@bonyad/ui/listbox'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { FieldFrame, type FieldOptions } from '../FieldFrame'
import { type SelectOptions, toOptionList } from '../options'

export interface ListboxProps extends FieldOptions {
  /**
   * Value → label, e.g. `{ tehran: 'تهران', shiraz: 'شیراز' }`, or a list of
   * `{ value, label, disabled }` (numeric ids, a disabled option).
   */
  options: SelectOptions
  /** Pick several values; the value is then `string[]`. */
  multiple?: boolean
  disabled?: boolean
}

/**
 * `Listbox`: a list of fixed options that stays open → `string` (`undefined` when nothing is picked),
 * or `string[]` with `multiple`. To save room use `Select`, or `Combobox` for a long list.
 *
 * @example
 * <form.AppField name="warehouses">
 *   {(field) => <field.Listbox label="انبارها" options={WAREHOUSE_LABELS} multiple />}
 * </form.AppField>
 */
export function Listbox({
  label,
  description,
  required,
  options,
  multiple = false,
  disabled,
}: ListboxProps) {
  const field = useFieldProps<string | string[] | undefined>({
    label,
    description,
    required,
    emptyValue: multiple ? [] : undefined,
  })
  const common = {
    id: field.id,
    name: field.name,
    disabled,
    'aria-invalid': field.invalid || undefined,
    'aria-describedby': field.describedBy,
    // The options take the focus: only leaving the whole list is a blur.
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) field.onBlur()
    },
    children: toOptionList(options).map((option) => (
      <ListboxItem
        key={option.value}
        value={option.value}
        disabled={option.disabled}
      >
        {option.label}
      </ListboxItem>
    )),
  }
  return (
    <FieldFrame field={field} description={description}>
      {multiple ? (
        <UiListbox
          {...common}
          multiple
          value={Array.isArray(field.value) ? field.value : []}
          onValueChange={(next: string[]) => field.onChange(next)}
        />
      ) : (
        <UiListbox
          {...common}
          value={typeof field.value === 'string' ? field.value : null}
          onValueChange={(next: string | null) =>
            field.onChange(next ?? undefined)
          }
        />
      )}
    </FieldFrame>
  )
}
