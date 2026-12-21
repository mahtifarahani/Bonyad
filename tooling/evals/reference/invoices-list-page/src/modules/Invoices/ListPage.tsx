import { PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { invoicesQuery } from './api'
import { invoiceColumns } from './components/InvoicesTable/columns'
import { invoicesSearch } from './schemas'

const route = getRouteApi('/(app)/invoices/')

export function InvoicesListPage() {
  const search = route.useSearch()
  const invoices = useQuery({
    ...invoicesQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, invoicesSearch),
    columns: invoiceColumns,
    data: invoices.data?.items ?? [],
    rowCount: invoices.data?.total,
  })

  return (
    <PageLayout>
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTable query={invoices} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
