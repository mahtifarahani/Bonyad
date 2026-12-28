/** One choice of a field, when a value → label record is not enough. */
export interface SelectOption {
  value: string
  label: string
  /** Shown, but it can't be picked. */
  disabled?: boolean
}

/**
 * The choices of `field.Select`, `NativeSelect`, `Combobox`, `Listbox` and `RadioGroup`: value → label,
 * or a list. Use a list when the values are numeric ids, as JavaScript sorts such keys of a record by
 * number, or when one option is `disabled`.
 *
 * @example
 * const byStatus: SelectOptions = { paid: 'پرداخت‌شده', pending: 'در انتظار' }
 * const cities: SelectOptions = data.map((city) => ({ value: String(city.id), label: city.name }))
 */
export type SelectOptions = Record<string, string> | readonly SelectOption[]

/** Both forms as a list. */
export function toOptionList(options: SelectOptions): readonly SelectOption[] {
  return Array.isArray(options)
    ? (options as readonly SelectOption[])
    : Object.entries(options as Record<string, string>).map(
        ([value, label]) => ({ value, label }),
      )
}

/**
 * The picked value for a ui select: `null` for none. `''` is none too, unless an option has it. So is
 * any value while there are no options yet (they are loading): the select would show the raw id. The
 * form keeps the value, and one that loaded options don't have still shows.
 */
export const pickedOf = (
  value: string | undefined,
  options: readonly SelectOption[] = [],
) =>
  options.length > 0 &&
  (value || options.some((option) => option.value === value))
    ? value!
    : null
