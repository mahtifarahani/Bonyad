import { createFileRoute } from '@tanstack/react-router'

import { DiscountCreatePage } from '@/modules/Discounts/modules/Create/Page'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/discounts/new')({
  staticData: {
    get title() {
      return routeTitle('discountNew')
    },
    permission: 'discounts.write',
  },
  component: DiscountCreatePage,
})
