import { useCallback, useMemo } from 'react'

import { showModal } from '@bonyad/ravand/dialog'
import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader } from '@bonyad/ui/card'
import { Skeleton } from '@bonyad/ui/skeleton'
import { IconLayoutGrid, IconPlus, IconTable } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { productsQuery } from './api'
import { ProductDialog } from './components/ProductDialog/ProductDialog'
import { ProductGrid } from './components/ProductGrid/ProductGrid'
import { ProductQuickLookSheet } from './components/ProductQuickLookSheet'
import { getProductColumns } from './components/ProductsTable/columns'
import { productMessages } from './messages'
import { productsSearchByLocale, type ProductView } from './schemas'

const route = getRouteApi('/(app)/products/')

function ProductGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, idx) => (
        <Card key={idx}>
          <CardHeader className="gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-44" />
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-2 w-full rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function ProductsPage() {
  const { locale } = useDemoLocale()
  const t = productMessages[locale]
  useDemoRole()
  const can = useCan()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const view: ProductView = search.view ?? 'table'

  const setView = (next: ProductView) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        view: next === 'table' ? undefined : next,
      }),
      replace: true,
    })

  const openQuickLook = useCallback(
    (id: string) =>
      void navigate({
        search: (previous) => ({
          ...previous,
          product: id,
        }),
        replace: true,
      }),
    [navigate],
  )

  const closeQuickLook = useCallback(
    () =>
      void navigate({
        search: (previous) => ({
          ...previous,
          product: undefined,
        }),
        replace: true,
      }),
    [navigate],
  )

  const products = useQuery({
    ...productsQuery(search),
    placeholderData: keepPreviousData,
  })
  const columns = useMemo(
    () => getProductColumns(locale, openQuickLook),
    [locale, openQuickLook],
  )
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
                type="button"
                variant={view === 'table' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label={t.table}
                aria-pressed={view === 'table'}
                onClick={() => setView('table')}
              >
                <IconTable />
              </Button>
              <Button
                type="button"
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
            <ProductGridSkeleton />
          ) : (
            <ProductGrid
              products={products.data.items}
              onQuickLook={openQuickLook}
            />
          )}
          <table.DataTablePagination />
        </div>
      </table.AppTable>
      <ProductQuickLookSheet
        productId={search.product}
        onClose={closeQuickLook}
      />
    </PageLayout>
  )
}
