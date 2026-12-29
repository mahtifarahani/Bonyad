'use client'

import type { ColumnDef, Row, RowData, Table } from '@tanstack/react-table'

import { Checkbox } from '@bonyad/ui/checkbox'

import { useRavandStrings } from '../../../app'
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
    header: ({ table }) => <SelectAllCheckbox<TData> table={table} />,
    cell: ({ row }) => <SelectRowCheckbox<TData> row={row} />,
  }
}

function SelectAllCheckbox<TData extends RowData>({
  table,
}: {
  table: Table<RavandTableFeatures, TData>
}) {
  const t = useRavandStrings()
  return (
    <Checkbox
      aria-label={t.selectAllRows}
      checked={
        table.getIsAllPageRowsSelected()
          ? true
          : table.getIsSomePageRowsSelected()
            ? 'indeterminate'
            : false
      }
      onCheckedChange={(checked) =>
        table.toggleAllPageRowsSelected(checked === true)
      }
    />
  )
}

function SelectRowCheckbox<TData extends RowData>({
  row,
}: {
  row: Row<RavandTableFeatures, TData>
}) {
  const t = useRavandStrings()
  return (
    <Checkbox
      aria-label={t.selectRow}
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onCheckedChange={(checked) => row.toggleSelected(checked === true)}
    />
  )
}
