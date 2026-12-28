'use client'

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
    // Centred in the screen, in the content area of `MainLayout`, or below the header and tabs of a
    // page (whose height is its content's, so a percentage has nothing to fill).
    <div
      className="flex min-h-dvh items-center justify-center p-10 in-data-[slot=main-content]:min-h-full in-data-[slot=page-layout]:min-h-[40dvh]"
      aria-busy="true"
    >
      <Spinner className="size-6" aria-label={t.pageLoading} />
    </div>
  )
}
