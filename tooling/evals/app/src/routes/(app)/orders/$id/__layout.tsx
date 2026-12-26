import { createFileRoute } from '@tanstack/react-router'

import { orderQuery } from '@/modules/Orders/api'
import { OrderDetailPage } from '@/modules/Orders/modules/Detail/Page'
import { routeTitle } from '@/modules/Panel/i18n'

// The order page: a TabLayout over the child routes with `staticData.tab`.
export const Route = createFileRoute('/(app)/orders/$id')({
  staticData: {
    get title() {
      return routeTitle('orderDetail')
    },
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(orderQuery(params.id)),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: loaderData.code }] : undefined,
  }),
  component: OrderDetailPage,
})
