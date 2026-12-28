import { createFileRoute } from '@tanstack/react-router'

import { customerQuery } from '@/modules/Customers/api'
import { customerName } from '@/modules/Customers/messages'
import { CustomerDetailPage } from '@/modules/Customers/modules/Detail/Page'
import { getLocale, routeTitle } from '@/modules/Panel/i18n'

// The customer page: a TabLayout over the child routes with `staticData.tab`.
export const Route = createFileRoute('/(app)/customers/$id')({
  staticData: {
    get title() {
      return routeTitle('customerDetail')
    },
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(customerQuery(params.id)),
  // The customer's name in the breadcrumb and the browser tab.
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: customerName(loaderData, getLocale()) }]
      : undefined,
  }),
  component: CustomerDetailPage,
})
