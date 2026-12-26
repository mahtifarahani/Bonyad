import { IconMessageChatbot } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { AssistantPage } from '@/modules/Assistant/Page'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/assistant/')({
  staticData: {
    get title() {
      return routeTitle('assistant')
    },
    icon: IconMessageChatbot,
    menu: { order: 6.5 },
    hotkey: ['G', 'A'],
  },
  component: AssistantPage,
})
