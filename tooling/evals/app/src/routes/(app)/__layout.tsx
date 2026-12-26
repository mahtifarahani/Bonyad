import { guard } from '@bonyad/ravand/router'
import { createFileRoute } from '@tanstack/react-router'

import {
  PanelLayout,
  PanelLayoutError,
} from '@/modules/Panel/components/PanelShell/PanelShell'

// The only guard: it signs users in and checks every page's `staticData.permission`.
// Its errors (e.g. «access denied») render inside the shell, with the menu.
export const Route = createFileRoute('/(app)')({
  beforeLoad: guard(),
  component: PanelLayout,
  errorComponent: PanelLayoutError,
})
