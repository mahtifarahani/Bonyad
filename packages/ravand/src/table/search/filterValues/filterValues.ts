import type { RavandStrings } from '../../../app'
import { type FilterDef, parseDateRange } from '../tableSearch/tableSearch'

/** One removable active filter chip derived from a list's URL search state. */
export interface ActiveFilterChip {
  /** Stable React key (`key` or `key:value` for multi-select). */
  id: string
  /** URL search key in `tableSearch`. */
  key: string
  /** Filter display label (from `.meta({ label })`). */
  label: string
  /** Formatted value text shown on the chip. */
  valueText: string
  /** Value to pass to `setFilter(key, removeValue)` when removing this chip. */
  removeValue: unknown
  /** Whether the value is free-form text that may need truncation. */
  isText?: boolean
}

const hasValue = (value: unknown) =>
  value !== undefined &&
  value !== null &&
  value !== '' &&
  (!Array.isArray(value) || value.length > 0)

/** Counts how many filter keys in `filters` currently have a value in `search`. */
export function countActiveFilters(
  filters: FilterDef[],
  search: Record<string, unknown>,
): number {
  let count = 0
  for (const filter of filters) {
    if (filter.hidden) continue
    if (hasValue(search[filter.key])) count += 1
  }
  return count
}

/** Formats every active filter in `search` into removable chip descriptors. */
export function activeFilterChips(
  filters: FilterDef[],
  search: Record<string, unknown>,
  t: RavandStrings,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = []

  for (const filter of filters) {
    if (filter.hidden) continue
    const raw = search[filter.key]
    if (!hasValue(raw)) continue

    switch (filter.kind) {
      case 'text': {
        chips.push({
          id: filter.key,
          key: filter.key,
          label: filter.label,
          valueText: String(raw),
          removeValue: undefined,
          isText: true,
        })
        break
      }
      case 'select': {
        // Hide raw IDs while async/remote options are still loading (empty map).
        const options = filter.options ?? {}
        if (Object.keys(options).length === 0) break
        const value = String(raw)
        chips.push({
          id: filter.key,
          key: filter.key,
          label: filter.label,
          valueText: options[value] ?? value,
          removeValue: undefined,
        })
        break
      }
      case 'boolean': {
        const bool = raw === true || raw === 'true'
        chips.push({
          id: filter.key,
          key: filter.key,
          label: filter.label,
          valueText: bool ? t.yes : t.no,
          removeValue: undefined,
        })
        break
      }
      case 'multiSelect': {
        const options = filter.options ?? {}
        if (Object.keys(options).length === 0) break
        const values = Array.isArray(raw) ? raw.map(String) : []
        for (const item of values) {
          const rest = values.filter((v) => v !== item)
          chips.push({
            id: `${filter.key}:${item}`,
            key: filter.key,
            label: filter.label,
            valueText: options[item] ?? item,
            removeValue: rest.length > 0 ? rest : undefined,
          })
        }
        break
      }
      case 'number': {
        const num = Number(raw)
        chips.push({
          id: filter.key,
          key: filter.key,
          label: filter.label,
          valueText: Number.isNaN(num) ? String(raw) : t.formatNumber(num),
          removeValue: undefined,
        })
        break
      }
      case 'dateRange': {
        const range = parseDateRange(String(raw))
        if (!range) break
        const from = t.formatDate(range.from)
        const to = range.to ? t.formatDate(range.to) : undefined
        chips.push({
          id: filter.key,
          key: filter.key,
          label: filter.label,
          valueText: t.dateRangeLabel(from, to),
          removeValue: undefined,
        })
        break
      }
    }
  }

  return chips
}
