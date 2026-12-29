'use client'

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { IconError404 } from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'

/**
 * Router default not-found page (shadcn `Empty`).
 *
 * @example
 * createRouter({ routeTree, context, defaultNotFoundComponent: NotFoundPage })
 */
export function NotFoundPage() {
  const t = useRavandStrings()
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconError404 />
        </EmptyMedia>
        <EmptyTitle>
          <h1>{t.notFoundTitle}</h1>
        </EmptyTitle>
        <EmptyDescription>{t.notFoundDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
