import type { VersionInfo } from '../../shared/protocol'
import type { useBeforeSlot } from './use-before-slot'
import type { useChatEvents } from './use-chat-events'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import { faDate, faNumber, faTime } from '@/lib/fa'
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
      toast(`نسخهٔ ${faNumber(turn)} بازگردانی شد.`)
    } catch {
      toast.error('بازگردانی انجام نشد. دوباره تلاش کنید.')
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
            بازگردانی نسخهٔ {faNumber(turn ?? 0)}؟
          </AlertDialogTitle>
          <AlertDialogDescription>
            صفحه به نسخهٔ {faNumber(turn ?? 0)} برمی‌گردد. نسخه‌های بعدی در لیست
            نسخه‌ها می‌مانند.
            {trayCount > 0 && (
              <span className="mt-2 block">موارد انتخاب‌شده پاک می‌شوند.</span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost" disabled={saving}>
            انصراف
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={running || saving}
            onClick={() => void restore()}
          >
            {saving && <Spinner className="size-4" />}بازگردانی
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
        title="دریافت نسخه‌ها انجام نشد."
        tone="error"
        action={{ label: 'تلاش دوباره', onClick: onRetry }}
      />
    )
  if (versions === null)
    return (
      <div aria-label="در حال دریافت نسخه‌ها" className="space-y-1">
        {[0, 1, 2].map((n) => (
          <Skeleton key={n} className="h-14" />
        ))}
      </div>
    )
  if (versions.length === 0)
    return (
      <EmptyState
        title="هنوز نسخه‌ای ساخته نشده است."
        description="پس از پایان اولین کار، نسخه‌ها اینجا می‌آیند."
      />
    )
  return (
    <ul
      data-testid="versions-list"
      aria-label="نسخه‌ها"
      className="overflow-hidden rounded-xl border border-border bg-background"
    >
      {versions.map((version) => {
        const viewed = slot.shown?.turn === version.turn
        const today =
          new Date(version.at).toDateString() === new Date().toDateString()
        const text =
          version.kind === 'manual_edit'
            ? `متن به «${version.text}» تغییر کرد`
            : version.auto
              ? 'اصلاح خودکار'
              : version.text ||
                (version.items > 0
                  ? `${faNumber(version.items)} مورد انتخاب‌شده`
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
                    نسخهٔ {faNumber(version.turn)}
                    {version.current && <Badge variant="secondary">فعلی</Badge>}
                    {version.kind === 'manual_edit' && (
                      <Badge variant="secondary">ویرایش دستی</Badge>
                    )}
                    {version.previewOk === false && (
                      <Badge variant="destructive">خطا</Badge>
                    )}
                  </span>
                  <span className="flex w-full min-w-0 items-center text-xs text-muted-foreground">
                    {today ? faTime(version.at) : faDate(version.at)}
                    {text && (
                      <>
                        <Dot />
                        <bdi dir="rtl" className="min-w-0 truncate">
                          {text}
                        </bdi>
                      </>
                    )}
                  </span>
                </button>
              </TooltipTrigger>
              {running && (
                <TooltipContent>
                  در حین کار نمی‌توان نسخه‌ای دیگر را دید.
                </TooltipContent>
              )}
            </Tooltip>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`گزینه‌های نسخهٔ ${faNumber(version.turn)}`}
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
                  {version.current ? 'دیدن نسخهٔ فعلی' : 'دیدن این نسخه'}
                </DropdownMenuItem>
                {!version.current && (
                  <>
                    <DropdownMenuItem
                      disabled={running}
                      onClick={() => void onView(version, true)}
                    >
                      <Icon name="compare" />
                      مقایسه با نسخهٔ فعلی
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      disabled={running}
                      onClick={() => onRestore(version.turn)}
                    >
                      <Icon name="undo" />
                      بازگردانی این نسخه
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
