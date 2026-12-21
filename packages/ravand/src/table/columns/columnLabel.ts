import type { RavandColumnMeta } from '../tableContexts'

/** A column's readable name: `meta.label`, else a string `header`, else its `id`. */
export function columnLabel(column: {
  id: string
  columnDef: { header?: unknown; meta?: RavandColumnMeta }
}): string {
  return (
    column.columnDef.meta?.label ??
    (typeof column.columnDef.header === 'string'
      ? column.columnDef.header
      : column.id)
  )
}
