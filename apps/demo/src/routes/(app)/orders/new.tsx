import { createFileRoute } from '@tanstack/react-router'

import { OrderCreatePage } from '@/modules/Orders/CreatePage'

export const Route = createFileRoute('/(app)/orders/new')({
  staticData: { title: 'سفارش جدید', permission: 'orders.write' },
  component: OrderCreatePage,
})
