import type { ReactNode } from 'react'

import type { RowData } from '@tanstack/react-table'

import { Button } from '@bonyad/ui/button'
import { IconX } from '@tabler/icons-react'
import { useFormatForAria, useHotkey } from '@tanstack/react-hotkeys'

import { ravandHotkeys, useRavandStrings } from '../../../app'
import { useTableContext } from '../../tableContexts'

export interface DataTableSelectionBarProps<TData extends RowData> {
  /** Bulk actions for the selected rows (their original data). */
  children: (rows: TData[], clear: () => void) => ReactNode
}

/**
 * A bar shown while rows are selected (add `selectColumn<Row>()` to the columns): the count, «لغو
 * انتخاب» (also `Escape`), and your bulk actions. `children` gets the selected rows' data and
 * `clear`, which resets the selection. Rows are told apart by their `id`, so a selection survives
 * paging.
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
  const t = useRavandStrings()
  const formatForAria = useFormatForAria()
  const rows = table.getSelectedRowModel().rows.map((row) => row.original)
  const clear = () => table.resetRowSelection()
  // Not from a text field: there Escape is the field's own (a search box clears itself).
  useHotkey(ravandHotkeys.clearSelection, clear, {
    enabled: rows.length > 0,
    ignoreInputs: true,
    meta: { name: t.clearSelection, group: t.shortcutsList },
  })
  if (rows.length === 0) return null
  return (
    <section
      data-slot="data-table-selection-bar"
      aria-label={t.bulkActions}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-sm shadow-xs dark:bg-primary/10 max-md:fixed max-md:inset-x-3 max-md:bottom-[calc(var(--ravand-bottom-nav-offset,0px)+max(0.75rem,env(safe-area-inset-bottom)))] max-md:z-40 max-md:bg-popover max-md:shadow-lg max-md:ring-1 max-md:ring-border"
    >
      <output className="font-medium tabular-nums">
        {t.rowsSelected(rows.length)}
      </output>
      <Button
        variant="ghost"
        size="sm"
        onClick={clear}
        aria-keyshortcuts={formatForAria(ravandHotkeys.clearSelection)}
      >
        <IconX data-icon="inline-start" />
        {t.clearSelection}
      </Button>
      <div className="ms-auto flex flex-wrap items-center gap-2">
        {children(rows, clear)}
      </div>
    </section>
  )
}
