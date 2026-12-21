import type { ChatEntry } from './chat-state'

import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useLayoutEffect, useRef, useState } from 'react'

import { formatNumber, formatDuration } from '@/lib/intl'
import { Dot } from '@/components/Dot/Dot'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { Item, ItemSeparator } from '@bonyad/ui/item'
import { STAGGER, usePresets } from '@/lib/motion'
import { ScrollArea } from '@bonyad/ui/scroll-area'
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

import { toolMeta, toolNameLabel } from './tool-meta'
import { tx } from '@/lib/i18n'

export function ActivityFeed(p: {
  entries: ChatEntry[]
  activeTurn: number | null
}) {
  const groups = new Map<
    number,
    Extract<ChatEntry, { type: 'tool' | 'question' }>[]
  >()
  for (const entry of p.entries) {
    if (entry.type !== 'tool' && entry.type !== 'question') continue
    const steps = groups.get(entry.turn)
    if (steps) steps.push(entry)
    else groups.set(entry.turn, [entry])
  }
  const turns = [...groups].sort(([a], [b]) => a - b)
  const latest = turns.at(-1)?.[0]
  const [expanded, setExpanded] = useState<number[]>(
    latest === undefined ? [] : [latest],
  )
  const root = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  const lastScrollTop = useRef<number | null>(null)
  const presets = usePresets()
  // Keys of the entries before the latest change: tools and questions that are new since then
  // animate in.
  const [seen, setSeen] = useState(() => ({
    entries: p.entries,
    before: new Set(p.entries.map((entry) => entry.key)),
  }))
  if (seen.entries !== p.entries)
    setSeen({
      entries: p.entries,
      before: new Set(seen.entries.map((entry) => entry.key)),
    })
  const arriving = new Map(
    p.entries
      .filter(
        (entry) =>
          !seen.before.has(entry.key) &&
          (entry.type === 'tool' || entry.type === 'question'),
      )
      .map((entry, index) => [entry.key, index]),
  )

  // A new turn opens on its own and closes the others.
  const [expandedFor, setExpandedFor] = useState(latest)
  if (expandedFor !== latest) {
    setExpandedFor(latest)
    setExpanded(latest === undefined ? [] : [latest])
  }

  useLayoutEffect(() => {
    const viewport = root.current?.querySelector(
      '[data-slot="scroll-area-viewport"]',
    )
    if (!viewport || !content.current || p.activeTurn === null) return
    // Collapsible height changes continue after the entries have committed.
    const observer = new ResizeObserver(() => {
      if (pinned.current) {
        viewport.scrollTop = viewport.scrollHeight
        lastScrollTop.current = viewport.scrollTop
      }
    })
    observer.observe(content.current)
    return () => observer.disconnect()
  }, [p.activeTurn])

  return (
    <ScrollArea
      ref={root}
      data-testid="activity-feed"
      className="h-full min-h-0 flex-1"
      onScrollCapture={(event) => {
        const viewport = event.target as HTMLElement
        if (
          lastScrollTop.current !== null &&
          Math.abs(viewport.scrollTop - lastScrollTop.current) < 1
        )
          return
        lastScrollTop.current = viewport.scrollTop
        pinned.current =
          viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <=
          40
      }}
    >
      <div
        ref={content}
        className={
          turns.length
            ? 'mx-auto flex min-h-full w-full max-w-140 flex-col justify-center p-4'
            : 'grid h-full place-items-center p-4'
        }
      >
        {!turns.length && (
          <EmptyState
            title={tx('هنوز فعالیتی ثبت نشده است.', 'No activity yet.')}
            description={tx(
              'گام‌های کار در هر نوبت اینجا می‌آیند.',
              'Each turn’s steps appear here.',
            )}
          />
        )}
        <div className={turns.length ? 'flex flex-col gap-2' : 'hidden'}>
          {turns.map(([turn, steps]) => (
            <Trace
              key={turn}
              className="rounded-xl border border-border bg-background px-4 py-3"
            >
              <TraceCollapsible
                open={expanded.includes(turn)}
                onOpenChange={(open) =>
                  setExpanded((current) =>
                    open
                      ? [...current, turn]
                      : current.filter((value) => value !== turn),
                  )
                }
              >
                <TraceCollapsibleTrigger className="w-full text-sm font-medium [&_[data-slot=trace-icon]]:size-3.5">
                  <bdi>
                    {tx('نوبت', 'Turn')} {formatNumber(turn)}
                  </bdi>{' '}
                  <bdi className="ms-2 font-normal text-muted-foreground">
                    {turn === p.activeTurn
                      ? tx('در حال کار', 'Working')
                      : `${formatNumber(steps.length)} ${tx('گام', steps.length === 1 ? 'step' : 'steps')}`}
                  </bdi>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent className="ms-0 border-0 p-0">
                  <ul data-slot="item-group" className="flex w-full flex-col">
                    <AnimatePresence initial={false}>
                      {steps.map((entry) => {
                        const question = entry.type === 'question'
                        const answered =
                          question &&
                          (entry.answers !== undefined ||
                            entry.cancelled === true)
                        // A label that only repeats the raw tool id says nothing a PM can read.
                        const label =
                          question ||
                          !entry.label ||
                          entry.label.startsWith('mcp__') ||
                          entry.label === entry.name
                            ? undefined
                            : entry.label
                        const file = !!label && /[/.]/.test(label)
                        return (
                          <Item
                            key={entry.key}
                            data-testid="activity-item"
                            className="rounded-none border-0 p-0"
                            render={
                              <m.li
                                {...presets.fadeUp}
                                initial={
                                  p.activeTurn === turn &&
                                  arriving.has(entry.key)
                                    ? presets.fadeUp.initial
                                    : false
                                }
                                animate={{
                                  ...presets.fadeUp.animate,
                                  transition: {
                                    ...presets.fadeUp.animate.transition,
                                    delay:
                                      Math.min(
                                        arriving.get(entry.key) ?? 0,
                                        STAGGER.max,
                                      ) * STAGGER.tools,
                                  },
                                }}
                              />
                            }
                          >
                            <TraceLine
                              status={
                                !question && entry.isError ? 'error' : undefined
                              }
                              className="grid w-full grid-cols-[16px_minmax(0,1fr)] items-start gap-2.5 py-1.5 leading-relaxed text-foreground"
                            >
                              <TraceIcon
                                className={
                                  !question && entry.isError
                                    ? 'mt-0.5'
                                    : 'mt-0.5 text-muted-foreground'
                                }
                              >
                                <AnimatePresence initial={false} mode="wait">
                                  <m.span
                                    key={
                                      !question && entry.running
                                        ? 'running'
                                        : !question && entry.isError
                                          ? 'error'
                                          : 'done'
                                    }
                                    {...presets.fade}
                                  >
                                    {!question && entry.running ? (
                                      <Spinner className="size-3.5" />
                                    ) : (
                                      <Icon
                                        name={
                                          question
                                            ? 'help'
                                            : toolMeta(entry.name).icon
                                        }
                                        size={16}
                                      />
                                    )}
                                  </m.span>
                                </AnimatePresence>
                              </TraceIcon>
                              <TraceTitle className="flex items-baseline gap-x-1 overflow-visible whitespace-normal [text-overflow:clip]">
                                <span className="shrink-0">
                                  {question
                                    ? tx('پرسش از شما', 'A question for you')
                                    : toolNameLabel(entry.name)}
                                </span>
                                {!question && label && (
                                  <>
                                    {' '}
                                    <bdi
                                      dir="auto"
                                      className="min-w-0 text-muted-foreground"
                                    >
                                      {file ? (
                                        <code
                                          dir="ltr"
                                          title={label}
                                          className="inline-block max-w-full truncate rounded-sm bg-muted px-1.5 align-middle font-mono text-xs"
                                        >
                                          {label.split('/').pop()}
                                        </code>
                                      ) : (
                                        entry.label?.replace(
                                          /^(\d+) edits$/,
                                          (_, n) =>
                                            `${formatNumber(Number(n))} ${tx('ویرایش', Number(n) === 1 ? 'edit' : 'edits')}`,
                                        )
                                      )}
                                    </bdi>
                                  </>
                                )}
                                {!question && entry.isError && (
                                  <span className="text-xs text-destructive">
                                    <Dot />
                                    {tx('ناموفق', 'Failed')}
                                  </span>
                                )}
                                {question && (
                                  <span
                                    className={
                                      answered
                                        ? 'text-xs text-muted-foreground'
                                        : 'text-xs text-muted-foreground'
                                    }
                                  >
                                    <Dot />
                                    {answered
                                      ? tx('پاسخ داده شد', 'Answered')
                                      : tx('منتظر پاسخ', 'Awaiting answer')}
                                  </span>
                                )}
                                {!question &&
                                  !entry.running &&
                                  entry.durationMs != null &&
                                  entry.durationMs >= 1000 && (
                                    <TraceDescription className="ms-1 text-xs leading-relaxed">
                                      {formatDuration(entry.durationMs)}
                                    </TraceDescription>
                                  )}
                              </TraceTitle>
                            </TraceLine>
                          </Item>
                        )
                      })}
                    </AnimatePresence>
                  </ul>
                  {p.entries.some(
                    (entry) =>
                      entry.turn === turn &&
                      entry.type === 'divider' &&
                      entry.stopReason === 'error',
                  ) && (
                    <>
                      <ItemSeparator />
                      <p className="text-sm leading-relaxed text-destructive">
                        {tx(
                          'کار با خطا متوقف شد.',
                          'The work stopped with an error.',
                        )}
                      </p>
                    </>
                  )}
                </TraceCollapsibleContent>
              </TraceCollapsible>
            </Trace>
          ))}
        </div>
      </div>
    </ScrollArea>
  )
}
