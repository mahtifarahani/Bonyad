import { guard } from '@bonyad/ravand/router'
import { createFileRoute, retainSearchParams } from '@tanstack/react-router'

import {
  PanelLayout,
  PanelLayoutError,
} from '@/modules/Panel/components/PanelShell/PanelShell'
import { workspaceSearch } from '@/modules/Panel/schemas'

// The only guard: it signs users in and checks every page's `staticData.permission`.
// Its errors (e.g. «access denied») render inside the shell, with the menu.
// `retainSearchParams(['workspace'])` keeps the chosen workspace/project in the URL on every page.
export const Route = createFileRoute('/(app)')({
  validateSearch: workspaceSearch,
  search: {
    middlewares: [retainSearchParams(['workspace'])],
  },
  beforeLoad: guard(),
  component: PanelLayout,
  errorComponent: PanelLayoutError,
})
