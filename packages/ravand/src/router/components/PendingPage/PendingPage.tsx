import { Spinner } from '@bonyad/ui/spinner'

import { useRavandStrings } from '../../../app'

/**
 * Router default pending page, shown while a route's loader waits longer than `pendingMs`.
 *
 * @example
 * createRouter({ routeTree, context, defaultPendingComponent: PendingPage })
 */
export function PendingPage() {
  const t = useRavandStrings()
  return (
    <div className="flex justify-center p-10" aria-busy="true">
      <Spinner className="size-6" aria-label={t.pageLoading} />
    </div>
  )
}
