import type { VersionInfo } from '../../shared/protocol'
import type { useBeforeSlot } from './use-before-slot'
import type { useChatEvents } from './use-chat-events'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import { formatDate, formatNumber, formatTime } from '@/lib/intl'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@bonyad/ui/alert-dialog'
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
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { ScrollArea } from '@bonyad/ui/scroll-area'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Spinner } from '@bonyad/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { useSidePanel } from './side-panel-state'
import { tx } from '@/lib/i18n'

export function VersionRestoreDialog({
  chatId,
  turn,
  running,
  slot,
  trayCount,
  onClose,
}: {
  chatId: string
  turn: number | null
  running: boolean
  slot: Pick<ReturnType<typeof useBeforeSlot>, 'hide'>
  trayCount: number
  onClose(): void
}) {
  const [saving, setSaving] = useState(false)
  const { show } = useSidePanel()
  async function restore() {
    if (turn === null || running || saving) return
    setSaving(true)
    try {
      await api.restore(chatId, turn)
      await slot.hide()
      show('preview')
      onClose()
      toast(
        tx(
          `نسخهٔ ${formatNumber(turn)} بازگردانی شد.`,
          `Version ${formatNumber(turn)} restored.`,
        ),
      )
    } catch {
      toast.error(
        tx(
          'بازگردانی انجام نشد. دوباره تلاش کنید.',
          'Restoring failed. Try again.',
        ),
      )
    } finally {
      setSaving(false)
    }
  }
  return (
    <AlertDialog
      open={turn !== null}
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {tx(
              `بازگردانی نسخهٔ ${formatNumber(turn ?? 0)}؟`,
              `Restore version ${formatNumber(turn ?? 0)}?`,
            )}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {tx(
              `صفحه به نسخهٔ ${formatNumber(turn ?? 0)} برمی‌گردد. نسخه‌های بعدی در لیست نسخه‌ها می‌مانند.`,
              `The page goes back to version ${formatNumber(turn ?? 0)}. Later versions stay in the list.`,
            )}
            {trayCount > 0 && (
              <span className="mt-2 block">
                {tx(
                  'موارد انتخاب‌شده پاک می‌شوند.',
                  'The selected items are cleared.',
                )}
              </span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost" disabled={saving}>
            {tx('انصراف', 'Cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={running || saving}
            onClick={() => void restore()}
          >
            {saving && <Spinner className="size-4" />}
            {tx('بازگردانی', 'Restore')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function VersionsBody({
  failed,
  versions,
  running,
  slot,
  onRetry,
  onView,
  onRestore,
}: {
  failed: boolean
  versions: VersionInfo[] | null
  running: boolean
  slot: Pick<ReturnType<typeof useBeforeSlot>, 'shown'>
  onRetry(): void
  onView(version: VersionInfo, compare?: boolean): Promise<void>
  onRestore(turn: number): void
}) {
  if (failed)
    return (
      <EmptyState
        title={tx('دریافت نسخه‌ها انجام نشد.', 'Could not load the versions.')}
        tone="error"
        action={{ label: tx('تلاش دوباره', 'Try again'), onClick: onRetry }}
      />
    )
  if (versions === null)
    return (
      <div
        aria-label={tx('در حال دریافت نسخه‌ها', 'Loading versions')}
        className="space-y-1"
      >
        {[0, 1, 2].map((n) => (
          <Skeleton key={n} className="h-14" />
        ))}
      </div>
    )
  if (versions.length === 0)
    return (
      <EmptyState
        title={tx('هنوز نسخه‌ای ساخته نشده است.', 'No versions yet.')}
        description={tx(
          'پس از پایان اولین کار، نسخه‌ها اینجا می‌آیند.',
          'Versions appear here after the first run ends.',
        )}
      />
    )
  return (
    <ul
      data-testid="versions-list"
      aria-label={tx('نسخه‌ها', 'Versions')}
      className="overflow-hidden rounded-xl border border-border bg-background"
    >
      {versions.map((version) => {
        const viewed = slot.shown?.turn === version.turn
        const today =
          new Date(version.at).toDateString() === new Date().toDateString()
        const text =
          version.kind === 'manual_edit'
            ? tx(
                `متن به «${version.text}» تغییر کرد`,
                `Text changed to “${version.text}”`,
              )
            : version.auto
              ? tx('اصلاح خودکار', 'Auto-fix')
              : version.text ||
                (version.items > 0
                  ? tx(
                      `${formatNumber(version.items)} مورد انتخاب‌شده`,
                      `${formatNumber(version.items)} selected items`,
                    )
                  : '')
        return (
          <li
            key={version.turn}
            data-testid="version-row"
            data-turn={version.turn}
            className={`group relative border-b border-border last:border-0 ${viewed ? 'bg-accent' : ''}`}
          >
            <Tooltip>
              <TooltipTrigger render={<span className="block" />}>
                <button
                  type="button"
                  aria-current={version.current ? 'true' : undefined}
                  disabled={running}
                  onClick={() => void onView(version)}
                  className="flex h-16 w-full min-w-0 flex-col justify-center gap-1 px-4 pe-12 text-start hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    {tx('نسخهٔ', 'Version')} {formatNumber(version.turn)}
                    {version.current && (
                      <Badge variant="secondary">{tx('فعلی', 'Current')}</Badge>
                    )}
                    {version.kind === 'manual_edit' && (
                      <Badge variant="secondary">
                        {tx('ویرایش دستی', 'Manual edit')}
                      </Badge>
                    )}
                    {version.previewOk === false && (
                      <Badge variant="destructive">{tx('خطا', 'Error')}</Badge>
                    )}
                  </span>
                  <span className="flex w-full min-w-0 items-center text-xs text-muted-foreground">
                    <span className="shrink-0 whitespace-nowrap">
                      {today ? formatTime(version.at) : formatDate(version.at)}
                    </span>
                    {text && (
                      <>
                        <Dot />
                        <bdi dir="auto" className="min-w-0 truncate">
                          {text}
                        </bdi>
                      </>
                    )}
                  </span>
                </button>
              </TooltipTrigger>
              {running && (
                <TooltipContent>
                  {tx(
                    'در حین کار نمی‌توان نسخه‌ای دیگر را دید.',
                    'You cannot view another version while it works.',
                  )}
                </TooltipContent>
              )}
            </Tooltip>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tx(
                      `گزینه‌های نسخهٔ ${formatNumber(version.turn)}`,
                      `Version ${formatNumber(version.turn)} options`,
                    )}
                    className={`absolute top-[18px] end-3 ${viewed ? '' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 data-popup-open:opacity-100'}`}
                  />
                }
              >
                <Icon name="more" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={running}
                  onClick={() => void onView(version)}
                >
                  <Icon name="eye" />
                  {version.current
                    ? tx('دیدن نسخهٔ فعلی', 'View the current version')
                    : tx('دیدن این نسخه', 'View this version')}
                </DropdownMenuItem>
                {!version.current && (
                  <>
                    <DropdownMenuItem
                      disabled={running}
                      onClick={() => void onView(version, true)}
                    >
                      <Icon name="compare" />
                      {tx(
                        'مقایسه با نسخهٔ فعلی',
                        'Compare with the current version',
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      disabled={running}
                      onClick={() => onRestore(version.turn)}
                    >
                      <Icon name="undo" />
                      {tx('بازگردانی این نسخه', 'Restore this version')}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        )
      })}
    </ul>
  )
}

export function VersionsTab(p: {
  chatId: string
  running: boolean
  events: Pick<
    ReturnType<typeof useChatEvents>,
    'endedTurns' | 'headTurn' | 'restored'
  >
  slot: Pick<ReturnType<typeof useBeforeSlot>, 'shown' | 'show' | 'hide'>
  onRestore(turn: number): void
}) {
  const { tab, show } = useSidePanel()
  const [versions, setVersions] = useState<VersionInfo[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const opened = useRef(false)
  useEffect(() => {
    if (tab === 'versions') opened.current = true
    if (!opened.current) return
    let cancelled = false
    setFailed(false)
    void api
      .versions(p.chatId)
      .then((list) => {
        if (!cancelled) setVersions(list.sort((a, b) => b.turn - a.turn))
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [
    p.chatId,
    p.events.endedTurns.length,
    p.events.headTurn,
    p.events.restored,
    tab,
    retry,
  ])

  async function view(version: VersionInfo, compare = false) {
    if (p.running) return
    if (version.current) await p.slot.hide()
    else {
      await p.slot.show(compare ? 'compare' : 'view', version.turn)
    }
    show('preview')
  }
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div
        className={
          failed || versions?.length === 0
            ? 'grid h-full place-items-center p-4'
            : 'mx-auto flex min-h-full w-full max-w-140 flex-col justify-center p-4'
        }
      >
        <VersionsBody
          failed={failed}
          versions={versions}
          running={p.running}
          slot={p.slot}
          onRetry={() => setRetry((n) => n + 1)}
          onView={view}
          onRestore={p.onRestore}
        />
      </div>
    </ScrollArea>
  )
}
