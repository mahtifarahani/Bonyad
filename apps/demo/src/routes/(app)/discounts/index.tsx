import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconDiscount2 } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { DiscountsPage } from '@/modules/Discounts/Page'
import { discountsSearch } from '@/modules/Discounts/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/discounts/')({
  staticData: {
    get title() {
      return routeTitle('discounts')
    },
    icon: IconDiscount2,
    menu: { order: 4.5 },
    hotkey: ['G', 'I'],
  },
  validateSearch: discountsSearch,
  search: { middlewares: tableSearchMiddlewares(discountsSearch) },
  component: DiscountsPage,
})
