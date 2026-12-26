import { createFileRoute } from '@tanstack/react-router'

import { CustomerCreatePage } from '@/modules/Customers/modules/Create/Page'

export const Route = createFileRoute('/(app)/customers/new')({
  staticData: { title: 'مشتری جدید', permission: 'customers.write' },
  component: CustomerCreatePage,
})
