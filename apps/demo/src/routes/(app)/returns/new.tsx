import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { ReturnCreatePage } from '@/modules/Returns/modules/Create/Page'

export const Route = createFileRoute('/(app)/returns/new')({
  staticData: {
    get title() {
      return routeTitle('returnNew')
    },
    permission: 'returns.write',
  },
  component: ReturnCreatePage,
})
