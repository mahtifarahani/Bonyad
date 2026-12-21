import type { ColumnDef, RowData } from '@tanstack/react-table'

import { Checkbox } from '@bonyad/ui/checkbox'

import type { RavandTableFeatures } from '../../tableContexts'

/**
 * The row-selection column: a checkbox per row and a "select all on this page" checkbox in the
 * header. Pair it with `table.DataTableSelectionBar` for bulk actions. Rows are identified by
 * their `id`, so the selection survives paging.
 *
 * @example
 * export const orderColumns = col.columns([selectColumn<Order>(), col.accessor('code', …)])
 */
export function selectColumn<TData extends RowData>(): ColumnDef<
  RavandTableFeatures,
  TData,
  unknown
> {
  return {
    id: 'select',
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="انتخاب همهٔ ردیف‌های این صفحه"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={
          !table.getIsAllPageRowsSelected() && table.getIsSomePageRowsSelected()
        }
        onCheckedChange={(checked) =>
          table.toggleAllPageRowsSelected(checked === true)
        }
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label="انتخاب ردیف"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
      />
    ),
  }
}
