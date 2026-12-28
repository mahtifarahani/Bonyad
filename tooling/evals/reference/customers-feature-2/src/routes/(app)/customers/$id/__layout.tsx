import { createFileRoute } from '@tanstack/react-router'

import { customerQuery } from '@/modules/Customers/api'
import { CustomerDetailPage } from '@/modules/Customers/modules/Detail/Page'

export const Route = createFileRoute('/(app)/customers/$id')({
  staticData: { title: 'مشتری' },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(customerQuery(params.id)),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: loaderData.name }] : undefined,
  }),
  component: CustomerDetailPage,
})
