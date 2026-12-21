import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { IconAdjustmentsHorizontal } from '@tabler/icons-react'

import { useTableContext } from '../../tableContexts'

/** A column's name in the menu: `meta.label`, else a string header, else its id. */
function columnName(column: {
  id: string
  columnDef: { header?: unknown; meta?: unknown }
}) {
  const label = (column.columnDef.meta as { label?: string } | undefined)?.label
  return (
    label ??
    (typeof column.columnDef.header === 'string'
      ? column.columnDef.header
      : column.id)
  )
}

/**
 * The «ستون‌ها» menu (shadcn data-table recipe): show or hide each column that can hide.
 * `DataTableToolbar` includes it; use it on its own in a custom bar.
 *
 * @example
 * <table.DataTableViewOptions />
 */
export function DataTableViewOptions() {
  const table = useTableContext()
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide())
  if (columns.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <IconAdjustmentsHorizontal data-icon="inline-start" />
        ستون‌ها
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>نمایش ستون‌ها</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {columns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(checked)}
            >
              {columnName(column)}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
