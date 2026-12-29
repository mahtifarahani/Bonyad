import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { SettingsNotificationsPage } from '@/modules/Settings/modules/Notifications/Page'

export const Route = createFileRoute('/(app)/settings/notifications')({
  staticData: {
    get title() {
      return routeTitle('settingsNotifications')
    },
    tab: {
      order: 2,
      get group() {
        return routeTitle('settingsGroupStore')
      },
    },
    hotkey: ['G', '2'],
  },
  component: SettingsNotificationsPage,
})
