import { createQueryClient } from '@bonyad/ravand/app'
import { ErrorPage, NotFoundPage, PendingPage } from '@bonyad/ravand/router'
import { createRouter } from '@tanstack/react-router'

import { auth } from '@/modules/Panel/auth'
import { errors } from '@/modules/Panel/errors'
import { routeTree } from '@/routeTree.gen'

export const queryClient = createQueryClient({ errors })

export const router = createRouter({
  routeTree,
  context: { queryClient, auth },
  // Let TanStack Query own freshness instead of the router's preload cache.
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: PendingPage,
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
