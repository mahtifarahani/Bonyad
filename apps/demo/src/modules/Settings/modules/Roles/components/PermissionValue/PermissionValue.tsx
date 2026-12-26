import { IconCheck, IconMinus } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from '../../../../messages'

/** A permission nobody can change here: a sign and a word. */
export function PermissionValue({
  allowed,
  title,
}: {
  allowed: boolean
  title?: string
}) {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale].rolesUi
  const Icon = allowed ? IconCheck : IconMinus
  return (
    <span
      title={title}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 text-xs',
        allowed ? 'font-medium text-foreground' : 'text-muted-foreground',
      )}
    >
      <Icon className={cn('size-4', allowed && 'text-success')} aria-hidden />
      {allowed ? t.allowed : t.restricted}
    </span>
  )
}
