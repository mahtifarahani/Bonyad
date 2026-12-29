'use client'

import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import {
  IconAlertTriangle,
  IconFilterOff,
  IconInbox,
} from '@tabler/icons-react'

import { useErrors, useRavandStrings } from '../../../app'

export interface DataTableMessageProps {
  /** Error state: shows error message and a retry button. */
  error?: unknown
  onRetry?: () => unknown
  /** Empty due to active filters: shows «clear filters». */
  hasFilters?: boolean
  onClearFilters?: () => void
  /** Title shown when the list itself is empty. */
  emptyTitle?: string
}

/** Shared empty / error state rendered inside either the table or the mobile card shell. */
export function DataTableMessage({
  error,
  onRetry,
  hasFilters,
  onClearFilters,
  emptyTitle,
}: DataTableMessageProps) {
  const t = useRavandStrings()
  const errors = useErrors()

  if (error !== undefined) {
    return (
      <Empty className="py-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconAlertTriangle />
          </EmptyMedia>
          <EmptyTitle className="text-sm">{t.listLoadFailed}</EmptyTitle>
          <EmptyDescription>{errors.toMessage(error)}</EmptyDescription>
        </EmptyHeader>
        {onRetry && (
          <EmptyContent>
            <Button variant="outline" onClick={() => void onRetry()}>
              {t.retry}
            </Button>
          </EmptyContent>
        )}
      </Empty>
    )
  }

  if (hasFilters) {
    return (
      <Empty className="py-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFilterOff />
          </EmptyMedia>
          <EmptyTitle className="text-sm">{t.noResultsTitle}</EmptyTitle>
          <EmptyDescription>{t.noResultsDescription}</EmptyDescription>
        </EmptyHeader>
        {onClearFilters && (
          <EmptyContent>
            <Button variant="outline" onClick={onClearFilters}>
              {t.clearFilters}
            </Button>
          </EmptyContent>
        )}
      </Empty>
    )
  }

  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconInbox />
        </EmptyMedia>
        <EmptyTitle className="text-sm">{emptyTitle ?? t.emptyList}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  )
}
