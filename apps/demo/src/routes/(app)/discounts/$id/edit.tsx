import { createFileRoute } from '@tanstack/react-router'

import { discountQuery } from '@/modules/Discounts/api'
import { DiscountEditPage } from '@/modules/Discounts/modules/Edit/Page'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/discounts/$id/edit')({
  staticData: {
    get title() {
      return routeTitle('discountEdit')
    },
    permission: 'discounts.write',
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(discountQuery(params.id)),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: loaderData.code }] : undefined,
  }),
  component: DiscountEditPage,
})
