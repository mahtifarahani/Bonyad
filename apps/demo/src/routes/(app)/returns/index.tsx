import { IconReceiptRefund } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { ReturnsPage } from '@/modules/Returns/Page'
import { returnsSearch } from '@/modules/Returns/schemas'

export const Route = createFileRoute('/(app)/returns/')({
  staticData: {
    get title() {
      return routeTitle('returns')
    },
    icon: IconReceiptRefund,
    permission: 'returns.read',
    menu: { order: 2.5 },
    hotkey: ['G', 'T'],
  },
  validateSearch: returnsSearch,
  component: ReturnsPage,
})
