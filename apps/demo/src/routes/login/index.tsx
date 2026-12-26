import { createFileRoute } from '@tanstack/react-router'

import { AuthPage } from '@/modules/Auth/Page'
import { loginSearch } from '@/modules/Auth/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/login/')({
  staticData: {
    get title() {
      return routeTitle('login')
    },
  },
  validateSearch: loginSearch,
  component: AuthPage,
})
