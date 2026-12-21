import type { ReactNode } from 'react'

import type { RowData } from '@tanstack/react-table'

import { Button } from '@bonyad/ui/button'
import { toPersianDigits } from '@bonyad/ui/lib/persian'
import { IconX } from '@tabler/icons-react'

import { useTableContext } from '../../tableContexts'

export interface DataTableSelectionBarProps<TData extends RowData> {
  /** Bulk actions for the selected rows (their original data). */
  children: (rows: TData[], clear: () => void) => ReactNode
}

/**
 * A bar shown while rows are selected (add `selectColumn()` to the columns): the count, «لغو
 * انتخاب», and your bulk actions. `clear` resets the selection, e.g. after the action succeeds.
 *
 * @example
 * <table.DataTableSelectionBar>
 *   {(rows: Order[], clear) => <BulkDeleteButton orders={rows} onDone={clear} />}
 * </table.DataTableSelectionBar>
 */
export function DataTableSelectionBar<TData extends RowData>({
  children,
}: DataTableSelectionBarProps<TData>) {
  const table = useTableContext<TData>()
  const rows = table.getSelectedRowModel().rows.map((row) => row.original)
  if (rows.length === 0) return null
  const clear = () => table.resetRowSelection()
  return (
    <section
      data-slot="data-table-selection-bar"
      aria-label="عملیات گروهی"
      className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm"
    >
      <span className="font-medium">
        {toPersianDigits(rows.length)} ردیف انتخاب شده
      </span>
      <Button variant="ghost" size="sm" onClick={clear}>
        <IconX data-icon="inline-start" />
        لغو انتخاب
      </Button>
      <div className="ms-auto flex flex-wrap items-center gap-2">
        {children(rows, clear)}
      </div>
    </section>
  )
}
