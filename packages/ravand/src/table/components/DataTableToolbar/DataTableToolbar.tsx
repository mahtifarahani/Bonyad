import type { ReactNode } from 'react'

import { Button } from '@bonyad/ui/button'
import { IconX } from '@tabler/icons-react'

import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import { useTableContext } from '../../tableContexts'
import { DataTableViewOptions } from '../DataTableViewOptions/DataTableViewOptions'
import { FilterControl } from './FilterControl'

/** `{ value, onValueChange }` for one filter, to spread on any `@bonyad/ui` input. */
export type FilterBinding = (key: string) => {
  value: unknown
  onValueChange: (value: unknown) => void
}

export interface DataTableToolbarProps {
  /**
   * Replaces the generated filters. Gets `bind(key)`, which returns `{ value, onValueChange }`
   * for any input; «clear filters» and the column menu stay.
   */
  children?: (bind: FilterBinding) => ReactNode
  /** Extra content at the inline end, before the column menu (e.g. an export button). */
  actions?: ReactNode
  /** Show the column-visibility menu. @default true */
  viewOptions?: boolean
}

/**
 * The filter bar above a list (shadcn data-table recipe), built from the list's `tableSearch`
 * schema: a debounced search box for text, `Select` for enums and booleans, a faceted
 * multi-select for enum arrays, `NumberInput` for numbers and a Jalali `DateRangePicker` for
 * `dateRange()`. Every change updates the URL and goes back to the first page.
 *
 * @example
 * <table.DataTableToolbar />
 * // custom controls:
 * <table.DataTableToolbar>
 *   {(bind) => <Switch aria-label="فقط فعال‌ها" checked={!!bind('active').value} … />}
 * </table.DataTableToolbar>
 */
export function DataTableToolbar({
  children,
  actions,
  viewOptions = true,
}: DataTableToolbarProps) {
  const table = useTableContext()
  const search = getTableSearch(table)
  const bind: FilterBinding = (key) => ({
    value: search?.search[key],
    onValueChange: (value) => search?.setFilter(key, value),
  })

  return (
    <div
      data-slot="data-table-toolbar"
      className="flex flex-wrap items-center gap-2"
    >
      {children
        ? children(bind)
        : search?.filters.map((filter) => (
            <FilterControl
              key={filter.key}
              filter={filter}
              {...bind(filter.key)}
            />
          ))}
      {search?.hasFilters && (
        <Button variant="ghost" onClick={search.clearFilters}>
          <IconX data-icon="inline-start" />
          پاک کردن فیلترها
        </Button>
      )}
      <div className="ms-auto flex items-center gap-2">
        {actions}
        {viewOptions && <DataTableViewOptions />}
      </div>
    </div>
  )
}
