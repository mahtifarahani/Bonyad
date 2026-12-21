import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { buttonVariants } from '@bonyad/ui/button'
import { IconPlus } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { customersQuery } from './api'
import { customerColumns } from './components/CustomersTable/columns'
import { customersSearch } from './schemas'

const route = getRouteApi('/(app)/customers/')

export function CustomersListPage() {
  const can = useCan()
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
        can('customers.write') && (
          <>
            <Link to="/customers/new" className={buttonVariants()}>
              <IconPlus data-icon="inline-start" />
              مشتری جدید
            </Link>
          </>
        )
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
