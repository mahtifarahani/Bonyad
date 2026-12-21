import { createFileRoute } from '@tanstack/react-router'

import { OrderSummary } from '@/modules/Orders/components/OrderSummary/OrderSummary'

export const Route = createFileRoute('/(app)/orders/$id/')({
  staticData: { title: 'خلاصه', tab: { order: 1 } },
  component: OrderSummary,
})
