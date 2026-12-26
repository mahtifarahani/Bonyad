import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/discounts')({
  staticData: {
    get title() {
      return routeTitle('discounts')
    },
    permission: 'discounts.read',
  },
})
