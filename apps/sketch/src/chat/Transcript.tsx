// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type {
  ChatEntry,
  ChatState,
  TurnActivityState,
  TurnFile,
} from './chat-state'
import type { IconName } from '@/components/Icon/Icon'

import { memo, useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { formatNumber } from '@/lib/intl'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@bonyad/ui/collapsible'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { Item, ItemContent } from '@bonyad/ui/item'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/MessageScroller/MessageScroller'
import { Spinner } from '@bonyad/ui/spinner'

import { ActivityGroup } from './ActivityGroup'
import {
  groupThreadEntries,
  pendingQuestion,
  turnFilesByTurn,
} from './chat-state'
import { ThreadEntry } from './ThreadEntry'
import { tx } from '@/lib/i18n'

interface TranscriptProps {
  chatId: string
  state: ChatState & { receivedAt?: number }
  onRestore(turn: number): Promise<unknown>
  onRetry(turn: number): Promise<void>
  onOpenPreview(): void
  shotUrl(file: string): string
}
type TranscriptActivityProps = Pick<TranscriptProps, 'shotUrl'> & {
  entries: ChatEntry[]
  state: TurnActivityState
  writing: boolean
  timing?: { startedAt: number; endedAt: number | null }
}
const NO_FILES: TurnFile[] = []
const renderEntry = (entry: ChatEntry) => <ThreadEntry entry={entry} />
// groupThreadEntries builds a new array per call; entry objects keep their identity, so compare items.
const sameActivity = (a: TranscriptActivityProps, b: TranscriptActivityProps) =>
  a.state === b.state &&
  a.writing === b.writing &&
  a.timing === b.timing &&
  a.shotUrl === b.shotUrl &&
  a.entries.length === b.entries.length &&
  a.entries.every((entry, index) => entry === b.entries[index])
const TranscriptActivity = memo(function TranscriptActivity({
  entries,
  state,
  writing,
  timing,
  shotUrl,
}: TranscriptActivityProps) {
  return (
    <ActivityGroup
      entries={entries}
      state={state}
      writing={writing}
      timing={timing}
      renderEntry={renderEntry}
      shotUrl={shotUrl}
    />
  )
}, sameActivity)

function fileIcon(path: string): IconName {
  const ext = path.slice(path.lastIndexOf('.') + 1).toLowerCase()
  if (['ts', 'tsx', 'js', 'jsx', 'css'].includes(ext)) return 'file-code'
  if (['json', 'yaml', 'yml'].includes(ext)) return 'file-json'
  if (['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext)) return 'image'
  return 'file'
}

export function TurnFiles({
  files,
  onOpenPreview,
}: {
  files: TurnFile[]
  onOpenPreview(): void
}) {
  const [open, setOpen] = useState(false)
  if (!files.length) return null
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      data-testid="turn-files"
      className="mb-3 min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-xs"
    >
      <div className="flex h-14 items-center gap-3 px-3">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
        >
          <Icon name="preview" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">
            {tx('تغییرات صفحه', 'Page changes')}
          </p>
          <p className="text-xs text-muted-foreground">
            {tx(
              `${formatNumber(files.length)} فایل تغییر کرد`,
              `${formatNumber(files.length)} files changed`,
            )}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenPreview}>
          {tx('باز کردن', 'Open')}
        </Button>
        <CollapsibleTrigger
          render={
            <IconButton
              icon="chevron-down"
              size="sm"
              label={tx('لیست فایل‌ها', 'List files')}
              tooltip={false}
              className="[&_svg]:transition-transform [&[data-panel-open]_svg]:rotate-180"
            />
          }
        />
      </div>
      <CollapsibleContent keepMounted>
        <div className="border-t border-border">
          {files.map((file) => {
            const slash = file.path.lastIndexOf('/')
            return (
              <Item
                key={file.path}
                size="sm"
                className="min-h-9 flex-nowrap rounded-none border-0 px-3 py-1"
              >
                <Icon
                  name={fileIcon(file.path)}
                  size={16}
                  className="shrink-0 text-muted-foreground"
                />
                <ItemContent className="min-w-0 gap-0">
                  <bdi dir="ltr" className="truncate text-sm text-foreground">
                    {file.path.slice(slash + 1)}
                  </bdi>
                  <bdi
                    dir="ltr"
                    title={file.path}
                    className="truncate font-mono text-xs text-muted-foreground"
                  >
                    {file.path}
                  </bdi>
                </ItemContent>
                <Badge
                  variant={
                    file.change === 'delete' ? 'destructive' : 'secondary'
                  }
                >
                  {file.change === 'write'
                    ? tx('تازه‌نوشته', 'Just written')
                    : file.change === 'edit'
                      ? tx('ویرایش', 'Edit')
                      : tx('حذف', 'Delete')}
                </Badge>
              </Item>
            )
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function errorMessage(raw: string): string {
  if (/ECONNRESET|ECONNREFUSED|ETIMEDOUT|Connection|fetch failed/i.test(raw))
    return tx(
      'اتصال به سرویس مدل قطع شد.',
      'Lost the connection to the model service.',
    )
  if (/stall|no SDK progress|timed? ?out/i.test(raw))
    return tx(
      'مدل مدتی پاسخ نداد و کار متوقف شد.',
      'The model stopped responding, so the work stopped.',
    )
  if (/HTTP 5\d\d|\b5\d\d\b|overloaded/i.test(raw))
    return tx('سرویس مدل خطا داد.', 'The model service returned an error.')
  return tx('کار با خطا متوقف شد.', 'The work stopped with an error.')
}

function TurnError({
  errors,
  retry,
}: {
  errors: Extract<ChatEntry, { type: 'error' }>[]
  retry?: () => Promise<void>
}) {
  const [pending, setPending] = useState(false)
  async function submit() {
    setPending(true)
    try {
      await retry?.()
    } catch {
      toast.error(tx('ارسال دوباره انجام نشد.', 'Resending failed.'), {
        duration: 6000,
      })
    } finally {
      setPending(false)
    }
  }
  return (
    <Alert
      variant="destructive"
      data-testid="turn-error"
      className="my-3 border-destructive/30 bg-destructive/10 px-4 py-3"
    >
      <AlertTitle>
        {tx('این نوبت با خطا متوقف شد', 'This turn stopped with an error')}
      </AlertTitle>
      <AlertDescription className="text-sm text-muted-foreground!">
        {errors.map((entry) => (
          <div key={entry.key}>
            <p>{errorMessage(entry.text ?? '')}</p>
            {entry.text && (
              <Collapsible className="mt-1">
                <CollapsibleTrigger className="group/details flex cursor-pointer items-center gap-1 text-xs text-muted-foreground">
                  <Icon
                    name="chevron-down"
                    size={12}
                    className="transition-transform group-data-[panel-open]/details:rotate-180"
                  />
                  {tx('جزئیات', 'Details')}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <pre
                    dir="ltr"
                    className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground"
                  >
                    {entry.text}
                  </pre>
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        ))}
      </AlertDescription>
      {retry && (
        <Button
          variant="outline"
          size="sm"
          className="mt-2 w-fit"
          disabled={pending}
          onClick={() => void submit()}
        >
          {pending ? <Spinner /> : <Icon name="reload" size={14} />}
          {tx('تلاش دوباره', 'Try again')}
        </Button>
      )}
    </Alert>
  )
}

export const Transcript = memo(function Transcript({
  chatId: id,
  state,
  onRestore,
  onRetry,
  onOpenPreview,
  ...props
}: TranscriptProps) {
  const { entries, activeTurn } = state
  const rows = useMemo(
    () => groupThreadEntries(entries, activeTurn),
    [entries, activeTurn],
  )
  const timing = state.timing
  const pendingKey = useMemo(() => pendingQuestion(entries)?.key, [entries])
  const outcomes = state.outcomes
  const latestDivider = entries.findLast((entry) => entry.type === 'divider')
  const latestTurn = entries.findLast((entry) => entry.type === 'user')?.turn
  const turns: { key: string; turn: number; rows: typeof rows }[] = []
  for (const row of rows) {
    const turn = row.kind === 'activity' ? row.entries[0].turn : row.entry.turn
    const last = turns.at(-1)
    if (last?.turn === turn) last.rows.push(row)
    else turns.push({ key: row.key, turn, rows: [row] })
  }
  const lastActivity = new Map<number, string>()
  for (const row of rows)
    if (row.kind === 'activity') lastActivity.set(row.entries[0].turn, row.key)
  const restore = useCallback(
    async (turn: number) => {
      try {
        await onRestore(turn)
        toast.success(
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
          { duration: 6000 },
        )
      }
    },
    [onRestore],
  )
  const { filesByTurn, answerByTurn } = useMemo(() => {
    const answers = new Map<number, string>()
    for (const entry of entries)
      if (entry.type === 'text') answers.set(entry.turn, entry.text)
    return { filesByTurn: turnFilesByTurn(entries), answerByTurn: answers }
  }, [entries])
  // The SSE replay has no end marker, so rows that appear in its first moments are not live.
  // Each row is classified once, when it first appears, by the time its batch arrived.
  const receivedAt = state.receivedAt ?? 0
  const [seen, setSeen] = useState(() => ({
    id,
    until: 0,
    live: new Map<string, boolean>(),
  }))
  const unseen = rows.filter((row) => !seen.live.has(row.key))
  if (seen.id !== id) setSeen({ id, until: 0, live: new Map() })
  else if (unseen.length) {
    let until = seen.until || receivedAt + 250
    // The replay arrives in batches; a batch that brings several new rows at once is still replay.
    if (unseen.length > 3) until = Math.max(until, receivedAt + 250)
    const live = new Map(seen.live)
    for (const row of unseen) live.set(row.key, receivedAt > until)
    setSeen({ id, until, live })
  }
  const isLive = (key: string) => seen.live.get(key) ?? false
  return (
    <MessageScrollerProvider
      key={id}
      autoScroll
      defaultScrollPosition="last-anchor"
    >
      <MessageScroller className="flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent
            role="log"
            aria-relevant="additions"
            aria-busy={activeTurn !== null}
            className="chat-column gap-0 py-6 [overflow-anchor:none]"
            data-enter={turns.length > 0 ? 'fade' : undefined}
          >
            {turns.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                {tx(
                  'پیام خود را بنویسید تا ساخت صفحه شروع شود.',
                  'Write your message to start building the page.',
                )}
              </p>
            ) : (
              turns.map((block) => (
                <section
                  key={block.key}
                  className="group/turn min-w-0"
                  data-latest={block.turn === latestTurn || undefined}
                >
                  {block.rows.map((row) => {
                    if (row.kind === 'activity') {
                      const turn = row.entries[0].turn
                      const errors = row.entries.filter(
                        (entry) => entry.type === 'error',
                      )
                      return (
                        <MessageScrollerItem
                          key={row.key}
                          messageId={row.key}
                          data-enter={isLive(row.key) ? 'lift' : undefined}
                          className="mb-3 [content-visibility:visible]"
                        >
                          <TranscriptActivity
                            entries={row.entries}
                            state={row.state}
                            writing={row.writing}
                            timing={
                              lastActivity.get(turn) === row.key
                                ? timing.get(turn)
                                : undefined
                            }
                            shotUrl={props.shotUrl}
                          />
                          {row.state === 'failed' && errors.length > 0 && (
                            <TurnError
                              errors={errors}
                              retry={
                                activeTurn === null &&
                                latestDivider?.turn === turn &&
                                latestDivider.stopReason === 'error'
                                  ? () => onRetry(turn)
                                  : undefined
                              }
                            />
                          )}
                        </MessageScrollerItem>
                      )
                    }
                    const { entry } = row
                    const files =
                      (entry.type === 'divider' &&
                        filesByTurn.get(entry.turn)) ||
                      NO_FILES
                    return (
                      <MessageScrollerItem
                        key={row.key}
                        messageId={row.key}
                        scrollAnchor={entry.type === 'user'}
                        data-enter={
                          isLive(row.key)
                            ? entry.type === 'user'
                              ? 'fade'
                              : 'lift'
                            : undefined
                        }
                        className="[content-visibility:visible]"
                      >
                        {files.length > 0 && (
                          <TurnFiles
                            files={files}
                            onOpenPreview={onOpenPreview}
                          />
                        )}
                        <ThreadEntry
                          entry={entry}
                          restorableTurns={state.endedTurns}
                          onRestore={restore}
                          onOpenPreview={
                            files.length > 0 && entry.turn === latestTurn
                              ? onOpenPreview
                              : undefined
                          }
                          docked={entry.key === pendingKey}
                          outcomes={outcomes.get(entry.turn)}
                          answer={
                            entry.type === 'divider'
                              ? answerByTurn.get(entry.turn)
                              : undefined
                          }
                        />
                      </MessageScrollerItem>
                    )
                  })}
                </section>
              ))
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton
          data-testid="jump-to-bottom"
          render={<Button variant="outline" size="sm" />}
          className="h-7 rounded-full px-3 text-sm font-medium shadow-(--shadow-float) data-[direction=end]:bottom-3 motion-reduce:transform-none"
        >
          <Icon name="arrow-down" size={14} />
          {tx('پرش به پایین', 'Jump to bottom')}
        </MessageScrollerButton>
      </MessageScroller>
    </MessageScrollerProvider>
  )
})
