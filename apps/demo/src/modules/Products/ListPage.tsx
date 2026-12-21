import { useMemo, useState } from 'react'

import { showModal } from '@bonyad/ravand/dialog'
import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button } from '@bonyad/ui/button'
import { IconLayoutGrid, IconPlus, IconTable } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { productsQuery } from './api'
import { ProductDialog } from './components/ProductDialog/ProductDialog'
import { ProductGrid } from './components/ProductGrid/ProductGrid'
import { getProductColumns } from './components/ProductsTable/columns'
import { productMessages } from './messages'
import { productsSearchByLocale } from './schemas'

const route = getRouteApi('/(app)/products/')

export function ProductsListPage() {
  const { locale } = useDemoLocale()
  const t = productMessages[locale]
  useDemoRole()
  const can = useCan()
  const [view, setView] = useState<'table' | 'grid'>('table')
  const search = route.useSearch()
  const products = useQuery({
    ...productsQuery(search),
    placeholderData: keepPreviousData,
  })
  const columns = useMemo(() => getProductColumns(locale), [locale])
  const table = useAppTable({
    ...useTableSearch(route, productsSearchByLocale[locale]),
    columns,
    data: products.data?.items ?? [],
    rowCount: products.data?.total,
  })

  return (
    <PageLayout
      description={t.description}
      actions={
        can('products.write') && (
          <Button onClick={() => void showModal(ProductDialog)}>
            <IconPlus data-icon="inline-start" />
            {t.add}
          </Button>
        )
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start gap-2">
            <div className="min-w-0 flex-1">
              <table.DataTableToolbar viewOptions={view === 'table'} />
            </div>
            <fieldset className="flex gap-1">
              <legend className="sr-only">{t.view}</legend>
              <Button
                variant={view === 'table' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label={t.table}
                aria-pressed={view === 'table'}
                onClick={() => setView('table')}
              >
                <IconTable />
              </Button>
              <Button
                variant={view === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label={t.grid}
                aria-pressed={view === 'grid'}
                onClick={() => setView('grid')}
              >
                <IconLayoutGrid />
              </Button>
            </fieldset>
          </div>
          {view === 'table' || products.isError ? (
            <table.DataTable query={products} />
          ) : products.isPending ? (
            <output>{t.loading}</output>
          ) : (
            <ProductGrid products={products.data.items} />
          )}
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
