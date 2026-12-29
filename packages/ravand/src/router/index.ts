'use client'

// @bonyad/ravand/router — typed route metadata, the guard, read hooks and default pages.
export { ErrorPage } from './components/ErrorPage/ErrorPage'
export { NotFoundPage } from './components/NotFoundPage/NotFoundPage'
export { PendingPage } from './components/PendingPage/PendingPage'
export {
  AccessDeniedError,
  guard,
  type GuardArgs,
  type GuardBeforeLoadArgs,
  type GuardMatch,
  type GuardOptions,
} from './guard/guard'
export { scrollToTopSelectors } from './scrollToTopSelectors'
export type {
  Permission,
  RavandAuth,
  RavandRouterContext,
  Register,
  RouteIcon,
} from './types'
export {
  type Breadcrumb,
  useBreadcrumbs,
} from './useBreadcrumbs/useBreadcrumbs'
export { useCan } from './useCan/useCan'
export { type MenuItem, useMenu } from './useMenu/useMenu'
export { useRouteHotkeys } from './useRouteHotkeys/useRouteHotkeys'
