import { useMemo } from 'react'

import { showModal } from '@bonyad/ravand/dialog'
import { PageLayout, useRememberList } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button } from '@bonyad/ui/button'
import { IconPlus } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { customersQuery } from './api'
import { BulkDeleteCustomersButton } from './components/BulkDeleteCustomersButton/BulkDeleteCustomersButton'
import { CustomerDialog } from './components/CustomerDialog/CustomerDialog'
import { getCustomerColumns } from './components/CustomersTable/columns'
import { customerText } from './messages'
import { customersSearchByLocale } from './schemas'
import type { Customer } from './types'

const route = getRouteApi('/(app)/customers/')

/** The offset list recipe: URL search → query → table, with filters, sort, paging and bulk delete. */
export function CustomersPage() {
  const can = useCan()
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const search = route.useSearch()
  useRememberList('customers', search)
  const customers = useQuery({
    ...customersQuery(search),
    placeholderData: keepPreviousData,
  })
  const columns = useMemo(() => getCustomerColumns(locale), [locale])
  const table = useAppTable({
    ...useTableSearch(route, customersSearchByLocale[locale]),
    columns,
    data: customers.data?.items ?? [],
    rowCount: customers.data?.total,
  })

  return (
    <PageLayout
      description={t.listDescription}
      actions={
        can('customers.write') && (
          <Button onClick={() => void showModal(CustomerDialog)}>
            <IconPlus data-icon="inline-start" />
            {t.newCustomer}
          </Button>
        )
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTableSelectionBar>
            {(rows: Customer[], clear) =>
              can('customers.write') && (
                <BulkDeleteCustomersButton customers={rows} onDone={clear} />
              )
            }
          </table.DataTableSelectionBar>
          <table.DataTable query={customers} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
