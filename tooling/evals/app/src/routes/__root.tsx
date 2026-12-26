import type { RavandRouterContext } from '@bonyad/ravand/router'
import { createRootRouteWithContext } from '@tanstack/react-router'

import { PanelRoot } from '@/modules/Panel/components/PanelShell/PanelShell'

// RavandProvider sits inside the router, so imperatively opened modals can use router hooks.
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: PanelRoot,
})
