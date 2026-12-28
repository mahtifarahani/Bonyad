import { useMemo } from 'react'

import { CreateButton, PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { discountsQuery } from './api'
import { getDiscountColumns } from './components/DiscountsTable'
import { getDiscountsMessages } from './messages'
import { discountsSearchByLocale } from './schemas'

const route = getRouteApi('/(app)/discounts/')

/** Offset list of discount codes with progress bars, code copy, and optimistic enable/disable switches. */
export function DiscountsPage() {
  const { locale } = useDemoLocale()
  const t = getDiscountsMessages(locale).list
  useDemoRole()
  const search = route.useSearch()

  const discounts = useQuery({
    ...discountsQuery(search),
    placeholderData: keepPreviousData,
  })
  const columns = useMemo(() => getDiscountColumns(locale), [locale])
  const table = useAppTable({
    ...useTableSearch(route, discountsSearchByLocale[locale]),
    columns,
    data: discounts.data?.items ?? [],
    rowCount: discounts.data?.total,
  })

  return (
    <PageLayout
      description={t.description}
      actions={
        <CreateButton
          render={<Link to="/discounts/new" />}
          permission="discounts.write"
        >
          {t.newDiscount}
        </CreateButton>
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTable query={discounts} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
