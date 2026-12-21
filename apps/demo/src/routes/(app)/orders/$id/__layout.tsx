import { createFileRoute } from '@tanstack/react-router'

import { orderQuery } from '@/modules/Orders/api'
import { OrderDetailPage } from '@/modules/Orders/DetailPage'

// The order page: a TabLayout over the child routes with `staticData.tab`.
export const Route = createFileRoute('/(app)/orders/$id')({
  staticData: { title: 'سفارش' },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(orderQuery(params.id)),
  component: OrderDetailPage,
})
