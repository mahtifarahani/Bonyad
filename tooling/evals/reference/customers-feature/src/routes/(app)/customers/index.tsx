import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconList } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { CustomersListPage } from '@/modules/Customers/ListPage'
import { customersSearch } from '@/modules/Customers/schemas'

export const Route = createFileRoute('/(app)/customers/')({
  staticData: { title: 'مشتری‌ها', icon: IconList, menu: { order: 10 } },
  validateSearch: customersSearch,
  search: { middlewares: tableSearchMiddlewares(customersSearch) },
  component: CustomersListPage,
})
