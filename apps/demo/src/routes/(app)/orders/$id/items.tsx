import { createFileRoute } from '@tanstack/react-router'

import { OrderItemsTable } from '@/modules/Orders/components/OrderItemsTable/OrderItemsTable'

export const Route = createFileRoute('/(app)/orders/$id/items')({
  staticData: { title: 'اقلام', tab: { order: 2 } },
  component: OrderItemsTable,
})
