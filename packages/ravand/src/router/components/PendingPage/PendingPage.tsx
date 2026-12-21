import { Spinner } from '@bonyad/ui/spinner'

/**
 * Router default pending page, shown while a route's loader waits longer than `pendingMs`.
 *
 * @example
 * createRouter({ routeTree, context, defaultPendingComponent: PendingPage })
 */
export function PendingPage() {
  return (
    <div className="flex justify-center p-10" aria-busy="true">
      <Spinner className="size-6" aria-label="در حال بارگذاری صفحه" />
    </div>
  )
}
