// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type { ChatEntry } from './chat-state'
import type { ComposerChip } from './tile-kinds'
import type { IconName } from '@/components/Icon/Icon'
import type { ReactNode } from 'react'

import { memo, use, useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'

import { formatNumber } from '@/lib/intl'
import { stopReasonLabel } from '@/lib/labels'
import { Badge } from '@bonyad/ui/badge'
import { Bubble, BubbleContent } from '@/components/Bubble/Bubble'
import { Button } from '@bonyad/ui/button'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { Marker, MarkerContent, MarkerIcon } from '@/components/Marker/Marker'
import { Message, MessageContent } from '@/components/Message/Message'

import Markdown from './Markdown'
import { QuestionSummary } from './QuestionCard'
import { SentItemsContext } from './sent-items'
import { Tile } from './Tile'
import {
  attachmentThumb,
  displayLabel,
  fileKind,
  trayItemTile,
} from './tile-kinds'
import { tx } from '@/lib/i18n'

function EventLine({
  action,
  detail,
  icon = 'info',
  children,
}: {
  action: string
  detail?: string
  icon?: IconName
  children?: ReactNode
}) {
  return (
    <Marker className="my-2 text-sm text-muted-foreground">
      <MarkerIcon>
        <Icon name={icon} size={14} />
      </MarkerIcon>
      <MarkerContent dir="auto">
        {action}
        {detail && <span className="whitespace-pre-wrap"> {detail}</span>}
      </MarkerContent>
      {children}
    </Marker>
  )
}

// An automatic fix turn carries the harness's English instruction to the agent; show it as a Persian event and keep the text behind a toggle.
function AutoFixLine({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mb-4">
      <EventLine
        icon="wrench"
        action={
          text.startsWith('The turn ended before the plan')
            ? tx(
                'ادامهٔ خودکار: کار نیمه‌تمام مانده بود و برای کامل شدنش نوبت تازه‌ای شروع شد.',
                'Continued: the work was left unfinished, so a new turn started to complete it.',
              )
            : tx(
                'اصلاح خودکار: پیش‌نمایش خطا داشت و برای رفع آن نوبت تازه‌ای شروع شد.',
                'Auto-fix: the preview had an error, so a new turn started to fix it.',
              )
        }
      >
        {text && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-1 text-xs text-muted-foreground"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open
              ? tx('پنهان کردن جزئیات', 'Hide details')
              : tx('جزئیات', 'Details')}
          </Button>
        )}
      </EventLine>
      {open && (
        <pre
          dir="ltr"
          className="mt-1 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-3 text-xs text-muted-foreground"
        >
          {text}
        </pre>
      )}
    </div>
  )
}

function UserMessage({
  entry,
  outcomes,
}: {
  entry: Extract<ChatEntry, { type: 'user' }>
  outcomes?: Map<number, boolean>
}) {
  const [expanded, setExpanded] = useState(false)
  const [long, setLong] = useState(false)
  const text = useRef<HTMLDivElement>(null)
  const textId = useId()
  const [notesOpen, setNotesOpen] = useState(false)
  const sent = use(SentItemsContext)
  const shotFiles = new Set(
    entry.items?.flatMap((item) => item.shot?.attachment ?? []),
  )
  const items = entry.items ?? []
  const canFocus = !!sent && entry.turn === sent.headTurn
  const tiles: ComposerChip[] = [
    ...items.map((item) => {
      return {
        ...trayItemTile(item, sent?.chatId ?? null),
        key: `item-${item.n}`,
        removable: false,
        onOpen: canFocus
          ? () => sent.open(entry.turn, items, item.n, outcomes)
          : undefined,
      }
    }),
    ...(entry.attachments ?? [])
      .filter((file) => !shotFiles.has(file.id))
      .map((file) => {
        const thumb = attachmentThumb(file.id)
        return {
          key: file.id,
          kind: 'file' as const,
          label: file.name,
          fileKind: fileKind(file.name),
          thumb,
          removable: false,
          onOpen: thumb ? () => window.open(thumb, '_blank') : undefined,
        }
      }),
  ]
  useEffect(() => {
    const element = text.current
    if (!element) return
    const measure = () =>
      setLong(
        element.scrollHeight >
          parseFloat(getComputedStyle(element).fontSize) * 12.8 + 1,
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [entry.text])
  return (
    <Message align="end" className="mb-4">
      <MessageContent>
        {tiles.length > 0 && (
          <ul
            data-testid="message-tiles"
            aria-label={tx('پیوست‌ها و یادداشت‌ها', 'Attachments and notes')}
            className="flex max-w-[85%] flex-wrap justify-end gap-2 self-end"
          >
            {tiles.map((chip) => (
              <Tile key={chip.key} chip={chip} size="xs" animate={false} />
            ))}
          </ul>
        )}
        {(entry.text || entry.auto || entry.steered) && (
          <Bubble variant="muted" align="end" className="max-w-[85%]">
            <BubbleContent className="rounded-2xl border-0 px-4 py-3 text-sm leading-[1.6] text-foreground">
              {entry.auto && (
                <Badge variant="outline" className="mb-2 text-muted-foreground">
                  {tx('خودکار', 'Auto')}
                </Badge>
              )}
              {entry.text && (
                <>
                  <div
                    id={textId}
                    ref={text}
                    dir="auto"
                    className="overflow-hidden break-words text-sm"
                    style={
                      expanded
                        ? undefined
                        : {
                            maxHeight: '12.8em',
                            ...(long && {
                              maskImage:
                                'linear-gradient(to bottom, #000 calc(100% - 3.5em), transparent)',
                            }),
                          }
                    }
                  >
                    <Markdown compact>{entry.text}</Markdown>
                  </div>
                  {long && (
                    <div className="mt-1 flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-1 text-xs text-muted-foreground"
                        aria-controls={textId}
                        aria-expanded={expanded}
                        onClick={() => setExpanded((value) => !value)}
                      >
                        {expanded
                          ? tx('نمایش کمتر', 'Show less')
                          : tx('نمایش کامل', 'Show all')}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </BubbleContent>
            {entry.steered && (
              <p className="mt-1 text-end text-xs text-muted-foreground">
                {tx('به کار در جریان افزوده شد', 'Added to the running work')}
              </p>
            )}
          </Bubble>
        )}
        {items.length > 0 && (
          <div className="flex max-w-[85%] flex-col items-end gap-2 self-end">
            <button
              type="button"
              data-testid="notes-chip"
              aria-expanded={notesOpen}
              onClick={() => setNotesOpen((value) => !value)}
              className="inline-flex h-7 items-center gap-1.5 rounded-full bg-muted px-3 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon name="chat" size={14} />
              {formatNumber(items.length)}{' '}
              {tx('یادداشت', items.length === 1 ? 'note' : 'notes')}
            </button>
            {notesOpen && (
              <div className="w-full space-y-2 rounded-2xl bg-muted px-4 py-3">
                {items.map((item) => {
                  const labels = item.selection
                    .map((s) => displayLabel(s))
                    .join(tx('، ', ', '))
                  const done = outcomes?.get(item.n)
                  const open = canFocus
                    ? () => sent.open(entry.turn, items, item.n, outcomes)
                    : undefined
                  const content = (
                    <>
                      <span className="sr-only">{formatNumber(item.n)}. </span>
                      <span className="font-medium">{labels}</span>
                      <span className="text-muted-foreground">
                        {item.note
                          ? `: ${item.note}`
                          : tx(' (بدون یادداشت)', ' (no note)')}
                      </span>
                      {done !== undefined && (
                        <span
                          data-testid="item-outcome"
                          className={`ms-1 inline-flex align-middle ${done ? 'text-primary' : 'text-muted-foreground'}`}
                        >
                          <Icon
                            name={done ? 'check' : 'circle-alert'}
                            size={14}
                          />
                          <span className="sr-only">
                            {done
                              ? tx('انجام شد', 'Done')
                              : tx('انجام نشد', 'Failed')}
                          </span>
                        </span>
                      )}
                    </>
                  )
                  return (
                    <div
                      key={item.n}
                      className="grid grid-cols-[20px_1fr] items-start gap-2 text-sm"
                      aria-label={`${formatNumber(item.n)}. ${labels}${item.note ? `: ${item.note}` : ''}`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-5 items-center justify-center rounded-full bg-background text-xs font-semibold"
                      >
                        {formatNumber(item.n)}
                      </span>
                      {open ? (
                        <button
                          type="button"
                          className="text-start"
                          onClick={open}
                        >
                          {content}
                        </button>
                      ) : (
                        <span>{content}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </MessageContent>
    </Message>
  )
}

function CopyAnswerButton({ answer }: { answer: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])
  return (
    <IconButton
      icon={copied ? 'check' : 'copy'}
      label={tx('کپی پاسخ', 'Copy answer')}
      size="sm"
      className="size-7 text-muted-foreground hover:text-foreground"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(answer)
          setCopied(true)
        } catch {
          toast.error(tx('کپی پاسخ ممکن نیست.', 'Cannot copy the answer.'), {
            duration: 6000,
          })
        }
      }}
    />
  )
}

export const ThreadEntry = memo(function ThreadEntry({
  entry,
  restorableTurns = [],
  onRestore,
  outcomes,
  answer,
  docked,
  onOpenPreview,
}: {
  entry: ChatEntry
  outcomes?: Map<number, boolean>
  answer?: string
  docked?: boolean
  restorableTurns?: number[]
  onRestore?(turn: number): void
  onOpenPreview?(): void
}) {
  switch (entry.type) {
    case 'user':
      if (entry.auto) return <AutoFixLine text={entry.text} />
      return <UserMessage entry={entry} outcomes={outcomes} />
    case 'text':
      return (
        <Message className="mb-3">
          <MessageContent>
            <Bubble variant="ghost" className="w-full">
              <BubbleContent dir="auto" className="w-full">
                <Markdown>{entry.text}</Markdown>
              </BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      )
    case 'question':
      return docked ? null : <QuestionSummary entry={entry} />
    case 'manual':
      return (
        <EventLine action={entry.text} icon="pencil">
          {restorableTurns.includes(entry.turn) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRestore?.(entry.turn)}
              className="shrink-0 text-xs text-muted-foreground"
            >
              {tx('بازگردانی این نسخه', 'Restore this version')}
            </Button>
          )}
        </EventLine>
      )
    case 'status':
      return <EventLine action={entry.text} />
    case 'divider': {
      const label =
        entry.stopReason !== 'end_turn' && entry.stopReason !== 'error'
          ? stopReasonLabel(entry.stopReason)
          : null
      const restorable = restorableTurns.includes(entry.turn)
      if (!answer && !restorable && !label && entry.previewOk !== false)
        return null
      return (
        <div
          data-testid="turn-divider"
          className="mb-4 flex min-h-7 items-center gap-2 text-xs text-muted-foreground"
        >
          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover/turn:opacity-100 group-focus-within/turn:opacity-100 group-data-[latest=true]/turn:opacity-100">
            {answer && <CopyAnswerButton answer={answer} />}
            {onOpenPreview && (
              <IconButton
                icon="preview"
                label={tx('نمایش در پیش‌نمایش', 'Show in preview')}
                size="sm"
                onClick={onOpenPreview}
                className="size-7 text-muted-foreground hover:text-foreground"
              />
            )}
            {restorable && entry.stopReason !== 'error' && (
              <IconButton
                icon="undo"
                label={tx('بازگردانی این نسخه', 'Restore this version')}
                size="sm"
                onClick={() => onRestore?.(entry.turn)}
                className="size-7 text-muted-foreground hover:text-foreground"
              />
            )}
          </div>
          {label && <span>{label}</span>}
          {entry.previewOk === false && (
            <span>{tx('پیش‌نمایش خطا دارد', 'The preview has errors')}</span>
          )}
        </div>
      )
    }
    default:
      return null
  }
})
