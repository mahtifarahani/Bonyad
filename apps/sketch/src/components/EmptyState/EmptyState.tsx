import type { IconName } from '@/components/Icon/Icon'

import { cn } from 'tailwind-variants'
import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { Icon } from '@/components/Icon/Icon'

type EmptyStateProps = {
  icon?: IconName
  title: string
  description?: string
  action?: { label: string; onClick(): void; variant?: 'default' | 'outline' }
  secondaryAction?: { label: string; onClick(): void }
  size?: 'md' | 'sm'
  tone?: 'neutral' | 'error'
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  size = 'md',
  tone = 'neutral',
}: EmptyStateProps) {
  const small = size === 'sm'
  return (
    <Empty
      data-testid="empty-state"
      data-tone={tone}
      role={tone === 'error' ? 'alert' : undefined}
      className={
        small
          ? 'min-h-9 flex-row justify-start gap-2 px-3 py-0 text-start'
          : 'gap-0 p-8'
      }
    >
      {icon && (
        <EmptyMedia
          className={cn(
            small ? '[&_svg]:size-4' : 'mb-3',
            tone === 'error' && 'text-destructive',
          )}
        >
          <Icon name={icon} size={small ? 16 : 20} />
        </EmptyMedia>
      )}
      <EmptyHeader className={small ? 'min-w-0 items-start' : 'gap-1'}>
        <EmptyTitle
          className={
            small
              ? 'text-sm font-normal text-muted-foreground'
              : 'text-sm font-semibold text-foreground'
          }
        >
          {title}
        </EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {(action || secondaryAction) && (
        <EmptyContent
          className={
            small
              ? 'ms-auto w-auto shrink-0 flex-row'
              : 'mt-4 w-auto flex-row gap-2'
          }
        >
          {action && (
            <Button
              size="sm"
              variant={small ? 'ghost' : (action.variant ?? 'outline')}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button size="sm" variant="ghost" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </EmptyContent>
      )}
    </Empty>
  )
}
