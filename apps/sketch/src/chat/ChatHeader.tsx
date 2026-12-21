import type { SessionSummary } from '../../shared/protocol'
import type { RunState } from './chat-state'

import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

import { INTL_LOCALE, tx } from '@/lib/i18n'
import { formatDate, formatNumber } from '@/lib/intl'
import { displayTitle, modelLabel } from '@/lib/labels'
import { SHORTCUTS } from '@/lib/shortcuts'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Dot } from '@/components/Dot/Dot'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { ElapsedTime } from '@/components/ElapsedTime/ElapsedTime'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { InlineEdit } from '@/components/InlineEdit/InlineEdit'
import { FADE, useTransitionFor } from '@/lib/motion'
import { Separator } from '@bonyad/ui/separator'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Spinner } from '@bonyad/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { PageHeader } from '@/frame/page-header'

import { useSidePanel } from './side-panel-state'

function relativeRun(at: number): string {
  const seconds = Math.max(0, (Date.now() - at) / 1000)
  const formatter = new Intl.RelativeTimeFormat(INTL_LOCALE, {
    numeric: 'auto',
  })
  if (seconds < 60) return formatter.format(-Math.floor(seconds), 'second')
  if (seconds < 3600)
    return formatter.format(-Math.floor(seconds / 60), 'minute')
  if (seconds < 86400)
    return formatter.format(-Math.floor(seconds / 3600), 'hour')
  if (seconds < 604800)
    return formatter.format(-Math.floor(seconds / 86400), 'day')
  return formatDate(at)
}

export function ChatHeader({
  session,
  runState,
  startedAt,
  turns,
  lastRunAt,
  approved,
  canApprove,
  onApprove,
  onRename,
}: {
  session: SessionSummary | undefined
  runState: RunState
  startedAt: number | null
  turns: number
  lastRunAt: number | null
  approved: boolean
  canApprove: boolean
  onApprove(): Promise<void>
  onRename(next: string): Promise<void>
}) {
  const panel = useSidePanel()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [approving, setApproving] = useState(false)
  const transition = useTransitionFor(FADE.in)
  const approve = async () => {
    setApproving(true)
    try {
      await onApprove()
      toast.success(tx('صفحه تأیید شد.', 'Page approved.'), { duration: 3000 })
    } catch {
      toast.error(
        tx('تأیید انجام نشد. دوباره تلاش کنید.', 'Approving failed. Try again.'),
        {
          duration: 6000,
          closeButton: true,
        },
      )
    } finally {
      setApproving(false)
    }
  }
  const titleClass =
    'min-w-0 flex-1 cursor-text rounded-sm text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
  return (
    // The chat's row lives in the shell's header (see page-header.tsx), as one bar.
    <PageHeader>
      <div
        data-slot="chat-header"
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <div className="min-w-0 flex-1">
          <div className="flex h-[22px] min-w-0 items-center gap-2">
            {session ? (
              <h1 className="flex min-w-0 flex-1 text-sm font-medium">
                <Tooltip>
                  <TooltipTrigger
                    delay={600}
                    // While editing it holds the title input, so it cannot be a button then.
                    render={
                      editing ? (
                        <div className={titleClass} />
                      ) : (
                        <button
                          type="button"
                          aria-label={displayTitle(session)}
                          className={`${titleClass} text-start`}
                          onClick={() => setEditing(true)}
                        />
                      )
                    }
                  >
                    <InlineEdit
                      data-testid="chat-title"
                      aria-label={tx('عنوان گفتگو', 'Chat title')}
                      value={displayTitle(session)}
                      editing={editing}
                      onEditingChange={setEditing}
                      onCommit={onRename}
                      className="inline-block h-[22px] max-w-full truncate rounded-sm text-start align-top text-sm leading-[22px] font-medium hover:bg-muted"
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    {tx('برای تغییر نام کلیک کنید', 'Click to rename')}
                  </TooltipContent>
                </Tooltip>
              </h1>
            ) : (
              <Skeleton className="h-3.5 w-40 max-w-full" />
            )}
            {approved && (
              <Badge variant="default">{tx('تأییدشده', 'Approved')}</Badge>
            )}
          </div>
          <div className="flex h-[18px] min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            {session ? (
              <span className="min-w-0 truncate">
                {turns > 0 && (
                  <>
                    <bdi>
                      {tx(
                        `${formatNumber(turns)} نوبت`,
                        `${formatNumber(turns)} ${turns === 1 ? 'turn' : 'turns'}`,
                      )}
                    </bdi>
                    {lastRunAt !== null && runState === 'idle' && (
                      <>
                        <Dot />
                        <bdi>
                          {tx('آخرین اجرا', 'Last run')}{' '}
                          {relativeRun(lastRunAt)}
                        </bdi>
                      </>
                    )}
                    <Dot />
                  </>
                )}
                {modelLabel(session.model)}
              </span>
            ) : (
              <Skeleton className="h-2.5 w-[220px] max-w-full" />
            )}
            <div
              data-testid="run-state"
              data-state={runState}
              aria-live="off"
              className={
                runState === 'idle'
                  ? 'grid w-0 shrink-0 overflow-hidden'
                  : 'grid shrink-0'
              }
            >
              <AnimatePresence initial={false}>
                <m.div
                  key={runState}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  className="col-start-1 row-start-1 flex items-center gap-1.5 whitespace-nowrap font-medium"
                >
                  {runState === 'running' && (
                    <>
                      <Spinner
                        aria-hidden="true"
                        role="presentation"
                        className="size-3"
                      />
                      {tx('در حال کار', 'Working')}
                      <Dot className="mx-0" />
                      <ElapsedTime startedAt={startedAt ?? undefined} />
                    </>
                  )}
                  {runState === 'waiting' && (
                    <>
                      <span className="size-1.5 rounded-full bg-secondary" />
                      {tx('در انتظار پاسخ شما', 'Waiting for your answer')}
                    </>
                  )}
                  {runState === 'error' && (
                    <>
                      <span className="size-1.5 rounded-full bg-destructive" />
                      {tx('خطا در آخرین نوبت', 'The last turn failed')}
                    </>
                  )}
                  {runState === 'reconnecting' &&
                    tx('در حال اتصال دوباره…', 'Reconnecting…')}
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <IconButton
                  icon="more"
                  iconSize={18}
                  label={tx('گزینه‌های گفتگو', 'Chat options')}
                  size="sm"
                  tooltip={false}
                />
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                disabled={!session}
                onClick={() => setEditing(true)}
              >
                <Icon name="pencil" />
                {tx('تغییر نام', 'Rename')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => panel.show('versions')}>
                <Icon name="history" />
                {tx('نسخه‌ها', 'Versions')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!session}
                onClick={() =>
                  session && navigate({ to: '/metrics/' + session.id })
                }
              >
                <Icon name="metrics" />
                {tx('معیارهای این گفتگو', 'Chat metrics')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <IconButton
            icon="panel-end"
            iconSize={18}
            size="sm"
            label={
              panel.open
                ? tx('پنهان کردن پیش‌نمایش', 'Hide preview')
                : tx('نمایش پیش‌نمایش', 'Show preview')
            }
            pressed={panel.open}
            shortcut={SHORTCUTS.panel}
            disabled={!panel.available}
            onClick={() => panel.setOpen(!panel.open)}
          />
          <Separator
            orientation="vertical"
            className="mx-0.5 h-4 data-vertical:self-center"
          />
          <Button
            variant={approved ? 'outline' : 'default'}
            size="sm"
            className="min-w-14 rounded-lg"
            disabled={!canApprove || approving}
            aria-busy={approving || undefined}
            onClick={() => void approve()}
          >
            {approving && <Spinner data-icon="inline-start" />}
            {tx('تأیید', 'Approve')}
          </Button>
        </div>
      </div>
    </PageHeader>
  )
}
