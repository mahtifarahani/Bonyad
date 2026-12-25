import type { RowData } from '@tanstack/react-table'

import { render } from '@testing-library/react'

import { RavandProvider } from '../app'
import { useAppTable } from '../table'

/** An in-memory Ravand table (no URL state) inside `RavandProvider`. */
export function renderTable<TRow extends RowData>({
  columns,
  data,
  locale = 'fa-IR',
}: {
  // oxlint-disable-next-line typescript/no-explicit-any -- any column helper output
  columns: any[]
  data: TRow[]
  locale?: string
}) {
  function Table() {
    const table = useAppTable({ columns, data })
    return (
      <table.AppTable>
        <table.DataTable />
        <table.DataTablePagination />
      </table.AppTable>
    )
  }
  return render(
    <RavandProvider locale={locale} theme={false}>
      <Table />
    </RavandProvider>,
  )
}
