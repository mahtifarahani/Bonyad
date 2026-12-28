import { useRavandStrings } from '@bonyad/ravand/app'
import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { IconDownload } from '@tabler/icons-react'
import { useState } from 'react'

import { type CsvCell, downloadCsv } from '@/utils/csv'

import { fetchOrdersExportCsv } from '../../api'
import { useOrdersMessages } from '../../messages'
import type { OrdersSearch } from '../../schemas'
import type { Order } from '../../types'

interface OrdersExportButtonProps {
  /** Rows on the current page. */
  rows: readonly Order[]
  /** Currently selected rows, if any. */
  selected: readonly Order[]
  /** Active list search, sent to the server when exporting all matching rows. */
  search: Pick<OrdersSearch, 'q' | 'status' | 'createdAt' | 'sort'>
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
  const [exporting, setExporting] = useState(false)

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

  const exportAll = async () => {
    setExporting(true)
    try {
      const csv = await fetchOrdersExportCsv(search)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'orders-all.csv'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" disabled={exporting}>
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
        <DropdownMenuItem onSelect={() => void exportAll()}>
          {t.list.exportAll}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
