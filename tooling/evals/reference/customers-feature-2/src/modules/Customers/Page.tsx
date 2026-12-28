import { CreateButton, PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { customersQuery } from './api'
import { customerColumns } from './components/CustomersTable/columns'
import { customersSearch } from './schemas'

const route = getRouteApi('/(app)/customers/')

export function CustomersPage() {
  const search = route.useSearch()
  const customers = useQuery({
    ...customersQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, customersSearch),
    columns: customerColumns,
    data: customers.data?.items ?? [],
    rowCount: customers.data?.total,
  })

  return (
    <PageLayout
      actions={
        <CreateButton
          render={<Link to="/customers/new" />}
          permission="customers.write"
        >
          مشتری جدید
        </CreateButton>
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTable query={customers} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
