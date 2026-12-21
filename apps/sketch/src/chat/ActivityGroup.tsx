// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type { ChatEntry, TurnActivityState } from './chat-state'
import type { ToolKind } from './tool-meta'
import type { ReactNode } from 'react'

import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useState } from 'react'
import { toast } from 'sonner'

import { formatLongDuration, formatNumber, formatDuration } from '@/lib/intl'
import { Button } from '@bonyad/ui/button'
import { Dot } from '@/components/Dot/Dot'
import { ElapsedTime } from '@/components/ElapsedTime/ElapsedTime'
import { Icon } from '@/components/Icon/Icon'
import { FADE, STAGGER, usePresets } from '@/lib/motion'
import { Spinner } from '@bonyad/ui/spinner'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/Trace/Trace'

import { bareToolName as bare, toolMeta, toolNameLabel } from './tool-meta'
import { tx } from '@/lib/i18n'

const SHIMMER = 'shimmer motion-reduce:shimmer-none'

function Joined({ parts }: { parts: string[] }) {
  return parts.map((part, index) => (
    <span key={index}>
      {index > 0 && <Dot />}
      <bdi>{part}</bdi>
    </span>
  ))
}

const PHRASES: Record<ToolKind, (n: string) => string> = {
  read: (n) => tx(`${n} فایل خوانده شد`, `${n} read`),
  attachment: (n) => tx(`${n} پیوست خوانده شد`, `${n} attachments read`),
  search: (n) => tx(`${n} جستجو`, `${n} searches`),
  api: (n) => tx(`${n} مراجعه به مستندات سرویس`, `${n} API doc lookups`),
  edit: (n) => tx(`${n} ویرایش`, `${n} edits`),
  delete: (n) => tx(`${n} فایل حذف شد`, `${n} deleted`),
  check: (n) => tx(`${n} بررسی پیش‌نمایش`, `${n} preview checks`),
  shot: (n) => tx(`${n} عکس از پیش‌نمایش`, `${n} screenshots`),
  ask: (n) => tx(`${n} پرسش`, `${n} questions`),
  other: (n) => tx(`${n} کار دیگر`, `${n} other steps`),
}
type Timing = { startedAt: number; endedAt: number | null }

export function summarizeActivity(
  entries: ChatEntry[],
  state: TurnActivityState,
  writing: boolean,
  timing?: Timing,
): { title: string[]; description?: string; failed: number; running: boolean } {
  const tools = entries.filter((entry) => entry.type === 'tool')
  const failed = tools.filter((entry) => entry.isError).length
  const running = state === 'running'
  if (entries.some((entry) => entry.type === 'waiting'))
    return {
      title: [tx('در انتظار نوبت اجرا', 'Waiting for a run slot')],
      failed,
      running,
    }
  const pending = tools.some(
    (entry) => entry.running && bare(entry.name) === 'ask_user',
  )
  if (pending)
    return {
      title: [tx('در انتظار پاسخ شما', 'Waiting for your answer')],
      failed,
      running: false,
    }
  if (running) {
    const tool = tools.findLast((entry) => entry.running)
    return {
      title: [
        tx('در حال کار', 'Working'),
        tool
          ? toolNameLabel(tool.name)
          : writing
            ? tx('در حال نوشتن', 'Writing')
            : tx('در حال بررسی', 'Checking'),
      ],
      failed,
      running,
    }
  }
  const counts = new Map<ToolKind, number>()
  for (const tool of tools) {
    const { kind } = toolMeta(tool.name)
    counts.set(kind, (counts.get(kind) ?? 0) + 1)
  }
  const phrases = (Object.keys(PHRASES) as ToolKind[])
    .filter((kind) => counts.has(kind))
    .map((kind) => PHRASES[kind](formatNumber(counts.get(kind)!)))
  const messages = entries.filter((entry) => entry.type === 'text').length
  if (messages)
    phrases.push(
      tx(
        `${formatNumber(messages)} پیام`,
        `${formatNumber(messages)} messages`,
      ),
    )
  const failedState = state === 'failed'
  const summary = phrases.length
    ? phrases.slice(0, 2)
    : failedState
      ? []
      : [tx('فعالیت', 'Activity')]
  const elapsed =
    timing?.endedAt != null ? timing.endedAt - timing.startedAt : 0
  const duration = elapsed >= 1000 ? formatLongDuration(elapsed) : null
  return {
    title:
      duration && state !== 'inactive'
        ? [tx('کار کرد', 'Worked'), duration, ...summary]
        : summary,
    description:
      state === 'failed'
        ? tx('ناموفق', 'Failed')
        : failed
          ? tx(
              `${formatNumber(failed)} ناموفق`,
              `${formatNumber(failed)} failed`,
            )
          : undefined,
    failed,
    running,
  }
}

export function traceStatus(entry: ChatEntry): 'running' | 'error' | undefined {
  if (entry.type === 'tool')
    return entry.running ? 'running' : entry.isError ? 'error' : undefined
  return entry.type === 'error' ? 'error' : undefined
}

function ToolWidget({
  entry,
  shotUrl,
}: {
  entry: Extract<ChatEntry, { type: 'tool' }>
  shotUrl(file: string): string
}) {
  const [open, setOpen] = useState(false)
  const [instant, setInstant] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>(
    'idle',
  )
  const name = entry.name
  const hasOutput = !!entry.shot || !!entry.content
  const shown = bare(entry.label) !== bare(name) ? entry.label : undefined
  const slash = shown ? shown.lastIndexOf('/') : -1
  const failed = entry.isError
  const line = (
    <TraceLine
      status={traceStatus(entry)}
      className="grid h-8 w-full flex-1 grid-cols-[16px_7rem_minmax(0,1fr)_3.5rem] items-center gap-2 text-sm"
    >
      <TraceIcon>
        {entry.running ? (
          <Spinner />
        ) : (
          <Icon name={toolMeta(name).icon} size={14} />
        )}
      </TraceIcon>
      <TraceTitle>{toolNameLabel(name)}</TraceTitle>
      <span
        dir="ltr"
        title={shown}
        className="flex min-w-0 justify-end overflow-hidden font-mono text-xs"
      >
        {shown && (
          <>
            <span className="truncate text-muted-foreground">
              {shown
                .slice(slash + 1)
                .replace(/^(\d+) edits$/, (_, n) =>
                  tx(
                    `${formatNumber(Number(n))} ویرایش`,
                    `${formatNumber(Number(n))} edits`,
                  ),
                )}
            </span>
          </>
        )}
      </span>
      <TraceDescription
        className={`text-end text-sm ${failed ? 'text-destructive' : 'text-muted-foreground'}`}
      >
        {failed
          ? tx('ناموفق', 'Failed')
          : entry.durationMs != null && entry.durationMs >= 100
            ? formatDuration(entry.durationMs)
            : ''}
      </TraceDescription>
    </TraceLine>
  )
  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(entry.content ?? '')
      setCopyState('copied')
      toast.success(tx('خروجی کپی شد.', 'Output copied.'))
    } catch {
      setCopyState('error')
      toast.error(tx('کپی انجام نشد.', 'Copying failed.'), { duration: 6000 })
    }
  }
  if (!hasOutput)
    return (
      <div className="flex h-8 items-center gap-1">
        {line}
        <span className="size-4 shrink-0" />
      </div>
    )
  return (
    <TraceCollapsible
      open={open}
      onOpenChange={setOpen}
      data-instant={instant || undefined}
    >
      <TraceCollapsibleTrigger
        className="h-8 w-full"
        onClick={(event) => setInstant(event.detail === 0)}
      >
        {line}
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="border-0 ps-0 text-xs">
        <div className="flex h-8 items-center justify-between text-muted-foreground">
          <span>{tx('خروجی', 'Output')}</span>
          <Button variant="ghost" size="sm" onClick={() => void copyOutput()}>
            <Icon name={copyState === 'copied' ? 'check' : 'copy'} size={14} />
            {copyState === 'copied'
              ? tx('کپی شد', 'Copied')
              : copyState === 'error'
                ? tx('کپی ناموفق', 'Copy failed')
                : tx('کپی', 'Copy')}
          </Button>
          <span aria-live="polite" className="sr-only">
            {copyState === 'copied'
              ? tx('خروجی ابزار کپی شد', 'Tool output copied')
              : copyState === 'error'
                ? tx('کپی خروجی ابزار ممکن نیست', 'Cannot copy the tool output')
                : ''}
          </span>
        </div>
        {entry.shot && (
          <img
            src={shotUrl(entry.shot)}
            alt={tx('عکس از پیش‌نمایش', 'Preview screenshot')}
            className="max-h-40 max-w-full rounded-md object-contain"
          />
        )}
        <pre
          dir="auto"
          className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-2.5 font-mono text-xs leading-5 text-muted-foreground"
        >
          {name === 'screenshot' && entry.shot
            ? tx('عکس ذخیره شد', 'Screenshot saved')
            : entry.content}
        </pre>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function Reasoning({
  entry,
}: {
  entry: Extract<ChatEntry, { type: 'reasoning' }>
}) {
  const [instant, setInstant] = useState(false)
  return (
    <TraceCollapsible data-instant={instant || undefined}>
      <TraceCollapsibleTrigger
        className="h-8 w-full"
        onClick={(event) => setInstant(event.detail === 0)}
      >
        <TraceLine className="grid h-8 w-full flex-1 grid-cols-[16px_7rem_minmax(0,1fr)_3.5rem] items-center gap-2 text-sm">
          <TraceIcon>
            <Icon name="brain" size={14} />
          </TraceIcon>
          <TraceTitle>{tx('بررسی', 'Reasoning')}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent
        keepMounted
        dir="auto"
        className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground"
      >
        {entry.text}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export function ActivityGroup({
  entries,
  state,
  writing,
  timing,
  renderEntry,
  shotUrl,
}: {
  entries: ChatEntry[]
  state: TurnActivityState
  writing: boolean
  timing?: Timing
  shotUrl(file: string): string
  renderEntry(entry: ChatEntry): ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const [instant, setInstant] = useState(false)
  // Entries already there on mount appear without the arrival animation.
  const [initialKeys] = useState(
    () => new Set(entries.map((entry) => entry.key)),
  )
  const presets = usePresets()
  const { title, description, running } = summarizeActivity(
    entries,
    state,
    writing,
    timing,
  )
  const waiting = entries.some((entry) => entry.type === 'waiting')
  const tools = entries.filter((entry) => entry.type === 'tool')
  const reasoning = entries.filter((entry) => entry.type === 'reasoning').length
  const messages = entries.filter((entry) => entry.type === 'text').length
  return (
    <Trace className="[&_[data-instant]_[data-slot=trace-collapsible-content]]:transition-none motion-reduce:[&_[data-slot=trace-collapsible-content]]:transition-none">
      <TraceCollapsible
        open={expanded}
        onOpenChange={setExpanded}
        data-instant={instant || undefined}
      >
        <TraceCollapsibleTrigger
          className="-mx-2 h-8 w-[calc(100%+1rem)] px-2 hover:bg-muted"
          onClick={(event) => setInstant(event.detail === 0)}
        >
          <TraceLine
            status={running && !waiting ? 'running' : undefined}
            className="text-sm text-muted-foreground"
          >
            <TraceIcon>
              <Icon name="activity" size={14} />
            </TraceIcon>
            <TraceTitle className="flex min-w-0 items-center gap-1 font-normal">
              <AnimatePresence initial={false} mode="popLayout">
                <m.span
                  key={title.join(' · ')}
                  {...presets.fade}
                  exit={{ opacity: 0, transition: FADE.out }}
                  // The title's text-clipped shimmer cannot paint through this animated layer, so the plain text spans carry it.
                  className="flex min-w-0 items-center gap-1 [-webkit-text-fill-color:currentColor]"
                >
                  {running && !waiting ? (
                    <>
                      <span className={SHIMMER}>
                        {tx('در حال کار', 'Working')}
                      </span>
                      <Dot />
                      {timing && (
                        <>
                          <ElapsedTime startedAt={timing.startedAt} />
                          <Dot />
                        </>
                      )}
                      <span className={`truncate ${SHIMMER}`}>{title[1]}</span>
                    </>
                  ) : (
                    <span className="truncate">
                      <Joined parts={title} />
                    </span>
                  )}
                </m.span>
              </AnimatePresence>
            </TraceTitle>
            {description && (
              <TraceDescription className="text-xs text-destructive">
                {description}
              </TraceDescription>
            )}
          </TraceLine>
          <span className="sr-only">
            {[
              reasoning
                ? tx(
                    `${formatNumber(reasoning)} بررسی`,
                    `${formatNumber(reasoning)} reasoning`,
                  )
                : '',
              tools.length
                ? tx(
                    `${formatNumber(tools.length)} فراخوانی ابزار`,
                    `${formatNumber(tools.length)} tool calls`,
                  )
                : '',
              messages
                ? tx(
                    `${formatNumber(messages)} پیام میانی`,
                    `${formatNumber(messages)} interim messages`,
                  )
                : '',
            ]
              .filter(Boolean)
              .join(tx('، ', ', '))}
          </span>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          {!waiting && (
            <Trace className="gap-1">
              <AnimatePresence initial={false}>
                {entries
                  .filter((entry) => entry.type !== 'error')
                  .map((entry, index) => (
                    <m.div
                      key={entry.key}
                      className="-mx-2 px-2"
                      {...(!initialKeys.has(entry.key) ? presets.fadeUp : {})}
                      transition={{
                        ...FADE.in,
                        delay: Math.min(index, STAGGER.max) * STAGGER.tools,
                      }}
                    >
                      {entry.type === 'tool' ? (
                        <ToolWidget entry={entry} shotUrl={shotUrl} />
                      ) : entry.type === 'reasoning' ? (
                        <Reasoning entry={entry} />
                      ) : (
                        <div className="text-sm text-muted-foreground [&>*]:mb-0">
                          {renderEntry(entry)}
                        </div>
                      )}
                    </m.div>
                  ))}
              </AnimatePresence>
            </Trace>
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
