import { createFileRoute } from '@tanstack/react-router'

import { CustomerEditPage } from '@/modules/Customers/modules/Detail/modules/Edit/Page'

export const Route = createFileRoute('/(app)/customers/$id/edit')({
  staticData: {
    title: 'ویرایش',
    tab: { order: 2 },
    permission: 'customers.write',
  },
  component: CustomerEditPage,
})
