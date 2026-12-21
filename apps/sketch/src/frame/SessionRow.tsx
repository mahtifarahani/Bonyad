import type { SessionSummary } from '../../shared/protocol'

import { useId, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import { tx } from '@/lib/i18n'
import { displayTitle, formatRunTime } from '@/lib/labels'
import { sessionActivity } from '@/lib/session-time'
import { useSessionList } from '@/lib/use-session-list'
import { cn } from 'tailwind-variants'
import { showConfirm } from '@bonyad/ravand/dialog'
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
}: {
  s: SessionSummary
  active: boolean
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
      toast.error(
        tx(
          'تغییر نام انجام نشد. دوباره تلاش کنید.',
          'Renaming failed. Try again.',
        ),
        {
          duration: 6000,
          closeButton: true,
        },
      )
    }
  }
  const remove = async () => {
    const confirmed = await showConfirm({
      title: tx('این گفتگو حذف شود؟', 'Delete this chat?'),
      description: tx(
        `«${title}» با همهٔ نسخه‌ها و پیش‌نمایشش پاک می‌شود و برنمی‌گردد.`,
        `“${title}” is deleted with all its versions and its preview. This cannot be undone.`,
      ),
      confirmLabel: tx('حذف', 'Delete'),
      confirmVariant: 'destructive',
    })
    if (!confirmed) return
    try {
      await api.remove(s.id)
      if (active) void navigate({ to: '/' })
      refresh()
      toast.success(tx('گفتگو حذف شد.', 'Chat deleted.'))
    } catch {
      toast.error(
        tx('حذف انجام نشد. دوباره تلاش کنید.', 'Deleting failed. Try again.'),
        {
          duration: 6000,
          closeButton: true,
        },
      )
    }
  }
  return (
    <SidebarMenuItem
      data-testid="session-row"
      data-session-id={s.id}
      data-active={active}
      className={cn(
        'group/row relative flex h-8 items-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-within:bg-sidebar-accent',
        active && 'bg-sidebar-accent text-sidebar-accent-foreground',
      )}
    >
      {editing ? (
        <InlineEdit
          value={title}
          editing={editing}
          onEditingChange={setEditing}
          onCommit={rename}
          aria-label={tx('نام گفتگو', 'Chat name')}
          className="ms-2 me-2 h-6 min-w-0 flex-1 text-sm"
        />
      ) : (
        <>
          <Link
            to="/c/$id"
            params={{ id: s.id }}
            // The name is the title alone: time and status sit beside the button as its description,
            // so its visible text and its name match (WCAG 2.5.3). ::after stretches it over the row.
            aria-label={title}
            aria-describedby={metaId}
            aria-current={active ? 'page' : undefined}
            className="flex h-8 min-w-0 flex-1 items-center rounded-md px-2 text-start text-sm after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
          >
            <span
              data-session-title
              dir="auto"
              className={cn(
                'min-w-0 flex-1 truncate text-start',
                active && 'font-medium',
              )}
            >
              {title}
            </span>
          </Link>
          <span
            id={metaId}
            aria-hidden
            className="flex shrink-0 items-center gap-1 pe-2 text-xs text-muted-foreground group-hover/row:invisible group-focus-within/row:invisible group-has-data-popup-open/row:invisible"
          >
            {s.running && (
              <span
                aria-label={tx('در حال کار', 'Working')}
                className="pulse-dot size-1.5 shrink-0 rounded-full bg-foreground"
              />
            )}
            {s.approvedAt && (
              <>
                <Icon name="check" size={12} />
                <span className="sr-only">{tx('تأییدشده', 'Approved')}</span>
              </>
            )}
            {formatRunTime(sessionActivity(s), { compact: true })}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <IconButton
                  icon="more"
                  label={tx('گزینه‌های گفتگو', 'Chat options')}
                  size="sm"
                  tooltip={false}
                  className="absolute end-1 size-6 opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-popup-open:opacity-100"
                />
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditing(true)}>
                <Icon name="pencil" />
                {tx('تغییر نام', 'Rename')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate({ to: '/metrics/' + s.id })}
              >
                <Icon name="metrics" />
                {tx('معیارهای این گفتگو', 'Chat metrics')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => void remove()}
              >
                <Icon name="trash" />
                {tx('حذف گفتگو', 'Delete chat')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </SidebarMenuItem>
  )
}
