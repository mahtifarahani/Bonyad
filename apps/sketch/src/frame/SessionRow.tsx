import type { SessionSummary } from '../../shared/protocol'

import { useId, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import { displayTitle, formatRunTime } from '@/lib/labels'
import { sessionActivity } from '@/lib/session-time'
import { useSessionList } from '@/lib/use-session-list'
import { cn } from 'tailwind-variants'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { InlineEdit } from '@/components/InlineEdit/InlineEdit'
import { SidebarMenuItem } from '@bonyad/ui/sidebar'

export function SessionRow({
  s,
  active,
  onOpen,
}: {
  s: SessionSummary
  active: boolean
  onOpen(): void
}) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const metaId = useId()
  const { patch, refresh } = useSessionList()
  const title = displayTitle(s)
  const rename = async (next: string) => {
    patch(s.id, { title: next })
    try {
      const saved = await api.rename(s.id, next)
      patch(s.id, saved)
      refresh()
    } catch {
      patch(s.id, { title: s.title })
      toast.error('تغییر نام انجام نشد. دوباره تلاش کنید.', {
        duration: 6000,
        closeButton: true,
      })
    }
  }
  return (
    <SidebarMenuItem
      data-testid="session-row"
      data-session-id={s.id}
      data-active={active}
      className={cn(
        'group/row relative flex h-8 items-center rounded-md hover:bg-muted focus-within:bg-muted active:bg-accent',
        active && 'bg-accent',
      )}
    >
      {editing ? (
        <InlineEdit
          value={title}
          editing={editing}
          onEditingChange={setEditing}
          onCommit={rename}
          aria-label="نام گفتگو"
          className="ms-11 me-2 h-6 min-w-0 flex-1 text-sm"
        />
      ) : (
        <>
          <button
            type="button"
            // The name is the title alone: time and status sit beside the button as its description,
            // so its visible text and its name match (WCAG 2.5.3). ::after stretches it over the row.
            aria-label={title}
            aria-describedby={metaId}
            aria-current={active ? 'page' : undefined}
            onClick={onOpen}
            className="flex h-8 min-w-0 flex-1 items-center rounded-md ps-11 pe-2 text-start text-sm after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
          >
            <span
              data-session-title
              dir="rtl"
              className={cn(
                'min-w-0 flex-1 truncate [text-align:right]',
                active && 'font-medium',
              )}
            >
              {title}
            </span>
          </button>
          <span
            id={metaId}
            aria-hidden
            className="flex shrink-0 items-center gap-1 pe-2 text-xs text-muted-foreground group-hover/row:invisible group-focus-within/row:invisible group-has-data-popup-open/row:invisible"
          >
            {s.running && (
              <span
                aria-label="در حال کار"
                className="pulse-dot size-1.5 shrink-0 rounded-full bg-foreground"
              />
            )}
            {s.approvedAt && (
              <>
                <Icon name="check" size={12} />
                <span className="sr-only">تأییدشده</span>
              </>
            )}
            {formatRunTime(sessionActivity(s), { compact: true })}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <IconButton
                  icon="more"
                  label="گزینه‌های گفتگو"
                  size="sm"
                  tooltip={false}
                  className="absolute end-1 size-6 opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-popup-open:opacity-100"
                />
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditing(true)}>
                <Icon name="pencil" />
                تغییر نام
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate({ to: '/metrics/' + s.id })}
              >
                <Icon name="metrics" />
                معیارهای این گفتگو
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </SidebarMenuItem>
  )
}
