import { useMemo } from 'react'

import { HotkeyKbd, outsideOverlay, ravandHotkeys } from '@bonyad/ravand/app'
import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button } from '@bonyad/ui/button'
import { IconPlus } from '@tabler/icons-react'
import { useHotkey } from '@tanstack/react-hotkeys'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'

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
  const can = useCan()
  const navigate = useNavigate()
  const search = route.useSearch()

  useHotkey(
    ravandHotkeys.create,
    () => void navigate({ to: '/discounts/new' }),
    {
      enabled: () => can('discounts.write') && outsideOverlay(),
      meta: { name: t.newDiscount },
    },
  )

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
        can('discounts.write') && (
          <Button
            nativeButton={false}
            aria-keyshortcuts="C"
            render={<Link to="/discounts/new" />}
          >
            <IconPlus data-icon="inline-start" />
            {t.newDiscount}
            <HotkeyKbd hotkey={ravandHotkeys.create} aria-hidden />
          </Button>
        )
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
