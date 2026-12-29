'use client'

import type { ErrorComponentProps } from '@tanstack/react-router'

import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { IconAlertTriangle, IconLock } from '@tabler/icons-react'
import { useRouter } from '@tanstack/react-router'

import { useErrors, useRavandStrings } from '../../../app'
import { AccessDeniedError } from '../../guard/guard'

/**
 * Router default error page (shadcn `Empty`). Shows "access denied" for `AccessDeniedError`
 * (thrown by `guard()`), otherwise the app's error message and a retry button.
 *
 * @example
 * createRouter({ routeTree, context, defaultErrorComponent: ErrorPage })
 */
export function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const errors = useErrors()
  const t = useRavandStrings()

  if (error instanceof AccessDeniedError) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconLock />
          </EmptyMedia>
          <EmptyTitle>
            <h1>{t.accessDeniedTitle}</h1>
          </EmptyTitle>
          <EmptyDescription>{t.accessDeniedDescription}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconAlertTriangle />
        </EmptyMedia>
        <EmptyTitle>
          <h1>{t.errorTitle}</h1>
        </EmptyTitle>
        <EmptyDescription>{errors.toMessage(error)}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          variant="outline"
          onClick={() => {
            reset()
            void router.invalidate()
          }}
        >
          {t.retry}
        </Button>
      </EmptyContent>
    </Empty>
  )
}
