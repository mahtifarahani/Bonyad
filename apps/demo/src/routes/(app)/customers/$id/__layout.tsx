import { createFileRoute } from '@tanstack/react-router'

import { customerQuery } from '@/modules/Customers/api'
import { CustomerDetailPage } from '@/modules/Customers/modules/Detail/Page'
import { routeTitle } from '@/modules/Panel/i18n'

// The customer page: a TabLayout over the child routes with `staticData.tab`.
export const Route = createFileRoute('/(app)/customers/$id')({
  staticData: {
    get title() {
      return routeTitle('customerDetail')
    },
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(customerQuery(params.id)),
  component: CustomerDetailPage,
})
