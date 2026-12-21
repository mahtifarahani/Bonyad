import { RavandProvider } from '@bonyad/ravand/app'
import type { RavandRouterContext } from '@bonyad/ravand/router'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

import { errors } from '@/modules/Panel/errors'

// RavandProvider sits inside the router, so imperatively opened modals can use router hooks.
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    <RavandProvider errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})
