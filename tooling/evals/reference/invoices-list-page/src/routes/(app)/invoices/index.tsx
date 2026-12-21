import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconReceipt } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { InvoicesListPage } from '@/modules/Invoices/ListPage'
import { invoicesSearch } from '@/modules/Invoices/schemas'

export const Route = createFileRoute('/(app)/invoices/')({
  staticData: { title: 'صورتحساب‌ها', icon: IconReceipt, menu: { order: 4 } },
  validateSearch: invoicesSearch,
  search: { middlewares: tableSearchMiddlewares(invoicesSearch) },
  component: InvoicesListPage,
})
