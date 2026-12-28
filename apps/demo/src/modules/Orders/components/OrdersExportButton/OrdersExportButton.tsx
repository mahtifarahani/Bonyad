import { useRavandStrings } from '@bonyad/ravand/app'
import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { IconDownload } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { type CsvCell, downloadBlob, downloadCsv } from '@/utils/csv'

import { exportOrders } from '../../api'
import { useOrdersMessages } from '../../messages'
import type { OrdersSearch } from '../../schemas'
import type { Order } from '../../types'

interface OrdersExportButtonProps {
  /** Rows on the current page. */
  rows: readonly Order[]
  /** Currently selected rows, if any. */
  selected: readonly Order[]
  /** Active list search, sent to the server when exporting all matching rows. */
  search: Pick<
    OrdersSearch,
    'q' | 'status' | 'createdAt' | 'datePreset' | 'sort'
  >
}

function toOrderRows(
  orders: readonly Order[],
  locale: 'fa' | 'en',
): CsvCell[][] {
  return orders.map((order) => [
    order.code,
    locale === 'en' ? order.customerEn : order.customer,
    order.status,
    // Keep amounts as plain numbers (Latin digits, no unit) and dates as ISO yyyy-MM-dd.
    order.total,
    order.createdAt,
  ])
}

/**
 * CSV export menu for a list: this page, selected rows, or every row matching the active filters
 * (fetched from the server so large exports never loop pages on the client).
 */
export function OrdersExportButton({
  rows,
  selected,
  search,
}: OrdersExportButtonProps) {
  const ravand = useRavandStrings()
  const { locale, t } = useOrdersMessages()

  const headers = [
    t.columns.code,
    t.columns.customer,
    t.columns.status,
    t.columns.total,
    t.columns.createdAt,
  ]

  const exportRows = (filename: string, list: readonly Order[]) => {
    downloadCsv(filename, headers, toOrderRows(list, locale))
  }

  // A failed export shows the panel's error toast, like any mutation.
  const exportAll = useMutation(exportOrders())

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" disabled={exportAll.isPending}>
            <IconDownload />
            {t.list.export}
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          disabled={rows.length === 0}
          onSelect={() => exportRows('orders-page.csv', rows)}
        >
          {t.list.exportPage}
        </DropdownMenuItem>
        {selected.length > 0 && (
          <DropdownMenuItem
            onSelect={() => exportRows('orders-selected.csv', selected)}
          >
            {t.list.exportSelected(ravand.formatNumber(selected.length))}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={() =>
            exportAll.mutate(search, {
              onSuccess: (file) => downloadBlob('orders-all.csv', file),
            })
          }
        >
          {t.list.exportAll}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
