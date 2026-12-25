import { useEffect, useRef, useState } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { useLocale } from '@bonyad/ui/locale'
import {
  IconArrowUp,
  IconCheck,
  IconCircleCheck,
  IconFilter,
  IconLayoutDashboard,
  IconLoader2,
  IconPointer,
  IconPointerFilled,
  IconPlus,
  IconReceipt,
  IconSearch,
  IconSparkles,
  IconUsers,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useI18n } from '../i18n/context'
import { SketchLogo } from './SketchLogo'

const LOOP_MS = 15200
const STATIC_FINAL_MS = 14000

const navIcons = [IconLayoutDashboard, IconReceipt, IconUsers] as const

type CursorState = 'hidden' | 'moving' | 'target' | 'pressing'

interface TimelineState {
  stageIndex: 0 | 1 | 2 | 3
  promptChars: number
  composerReady: boolean
  composerPressing: boolean
  promptSent: boolean
  buildStepsVisible: number
  buildStepsDone: number
  buildDone: boolean
  panelEmpty: boolean
  shellReady: boolean
  toolbarReady: boolean
  rowsReady: number
  selectMode: boolean
  cursorState: CursorState
  elementSelected: boolean
  bubbleOpen: boolean
  commentChars: number
  commentSending: boolean
  commentSent: boolean
  fixStarted: boolean
  fixDone: boolean
  buttonUpdated: boolean
  approved: boolean
}

function getTimelineState(
  ms: number,
  promptLen: number,
  commentLen: number,
): TimelineState {
  const promptSent = ms >= 2850
  const promptChars = promptSent
    ? promptLen
    : Math.min(
        promptLen,
        Math.floor((Math.max(0, ms - 120) / 2280) * promptLen),
      )
  const composerReady = !promptSent && ms >= 2400
  const composerPressing = !promptSent && ms >= 2650

  const buildStepsVisible = ms >= 5450 ? 3 : ms >= 4150 ? 2 : ms >= 3150 ? 1 : 0
  const buildStepsDone = ms >= 6650 ? 3 : ms >= 5450 ? 2 : ms >= 4150 ? 1 : 0
  const buildDone = ms >= 6700

  const panelEmpty = ms < 3300
  const shellReady = ms >= 4250
  const toolbarReady = ms >= 4950
  const rowsReady = ms >= 6300 ? 3 : ms >= 5950 ? 2 : ms >= 5600 ? 1 : 0

  const selectMode = ms >= 7350 && ms < 11550
  const cursorState: CursorState =
    ms >= 8350 && ms < 8600
      ? 'pressing'
      : ms >= 7650 && ms < 8950
        ? 'target'
        : ms >= 7420 && ms < 7650
          ? 'moving'
          : 'hidden'
  const elementSelected = ms >= 8500 && ms < 11550
  const bubbleOpen = ms >= 8700 && ms < 11550
  const commentChars = !bubbleOpen
    ? 0
    : Math.min(
        commentLen,
        Math.floor((Math.max(0, ms - 8850) / 2050) * commentLen),
      )
  const commentSending = bubbleOpen && ms >= 11100

  const commentSent = ms >= 11550
  const fixStarted = ms >= 11750
  const fixDone = ms >= 12700
  const buttonUpdated = ms >= 12500
  const approved = ms >= 13300

  const stageIndex: 0 | 1 | 2 | 3 =
    ms >= 11550 ? 3 : ms >= 7350 ? 2 : ms >= 2850 ? 1 : 0

  return {
    stageIndex,
    promptChars,
    composerReady,
    composerPressing,
    promptSent,
    buildStepsVisible,
    buildStepsDone,
    buildDone,
    panelEmpty,
    shellReady,
    toolbarReady,
    rowsReady,
    selectMode,
    cursorState,
    elementSelected,
    bubbleOpen,
    commentChars,
    commentSending,
    commentSent,
    fixStarted,
    fixDone,
    buttonUpdated,
    approved,
  }
}

function timelineKey(s: TimelineState): string {
  return [
    s.stageIndex,
    s.promptChars,
    s.composerReady ? 1 : 0,
    s.composerPressing ? 1 : 0,
    s.promptSent ? 1 : 0,
    s.buildStepsVisible,
    s.buildStepsDone,
    s.buildDone ? 1 : 0,
    s.panelEmpty ? 1 : 0,
    s.shellReady ? 1 : 0,
    s.toolbarReady ? 1 : 0,
    s.rowsReady,
    s.selectMode ? 1 : 0,
    s.cursorState,
    s.elementSelected ? 1 : 0,
    s.bubbleOpen ? 1 : 0,
    s.commentChars,
    s.commentSending ? 1 : 0,
    s.commentSent ? 1 : 0,
    s.fixStarted ? 1 : 0,
    s.fixDone ? 1 : 0,
    s.buttonUpdated ? 1 : 0,
    s.approved ? 1 : 0,
  ].join('|')
}

export function SketchDemo({ compact = false }: { compact?: boolean }) {
  const { copy } = useI18n()
  const { formatNumber, formatDigits } = useLocale()
  const { demo } = copy.sketchPage
  const rootRef = useRef<HTMLElement>(null)
  const [reducedMotion, setReducedMotion] = useState(() =>
    compact
      ? true
      : typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  )
  const [elapsedMs, setElapsedMs] = useState(0)

  const elapsedRef = useRef(0)
  const lastKeyRef = useRef('')

  useEffect(() => {
    if (compact) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMediaChange = () => setReducedMotion(media.matches)
    media.addEventListener('change', onMediaChange)
    return () => media.removeEventListener('change', onMediaChange)
  }, [compact])

  useEffect(() => {
    if (compact) return
    const node = rootRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold: 0.1 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [compact])

  useEffect(() => {
    if (compact) return
    const onVisibility = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [compact])

  useEffect(() => {
    if (compact || reducedMotion || !inView || !tabVisible) return
    let rafId = 0
    let lastTs = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(now - lastTs, 100)
      lastTs = now
      elapsedRef.current = (elapsedRef.current + dt) % LOOP_MS
      const next = getTimelineState(
        elapsedRef.current,
        demo.prompt.length,
        demo.comment.length,
      )
      const key = timelineKey(next)
      if (key !== lastKeyRef.current) {
        lastKeyRef.current = key
        setElapsedMs(elapsedRef.current)
      }
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [
    compact,
    reducedMotion,
    inView,
    tabVisible,
    demo.prompt.length,
    demo.comment.length,
  ])

  const state = getTimelineState(
    compact || reducedMotion ? STATIC_FINAL_MS : elapsedMs,
    demo.prompt.length,
    demo.comment.length,
  )

  const promptDraft = state.promptSent
    ? ''
    : demo.prompt.slice(0, state.promptChars)
  const commentDraft = demo.comment.slice(0, state.commentChars)
  const animated = !compact && !reducedMotion

  const frame = (
    <div
      aria-hidden="true"
      className={cn(
        'overflow-clip rounded-xl border bg-card select-none',
        !compact && 'workbench shadow-sm',
      )}
    >
      {/* Mock Sketch window chrome */}
      <div className="workbench-bar flex items-center justify-between gap-2 border-b px-3 py-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <SketchLogo className="size-4 shrink-0" />
          <span className="truncate font-semibold text-foreground">
            {demo.appName}
          </span>
          <span className="text-border">/</span>
          <span className="truncate text-muted-foreground">
            {demo.threadTitle}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!compact && (
            <span
              dir="ltr"
              className="hidden rounded-md border bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline-block"
            >
              {demo.route}
            </span>
          )}
          <span
            className={cn(
              'inline-flex size-6 items-center justify-center rounded-md border transition-colors',
              state.selectMode
                ? 'border-primary/40 bg-primary/15 text-primary'
                : 'border-transparent text-muted-foreground',
            )}
          >
            <IconPointer className="size-3.5" />
          </span>
          {state.approved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary">
              <IconCircleCheck className="size-3.5" />
              <span>{demo.approved}</span>
            </span>
          )}
        </div>
      </div>

      {/* Subtle 4-stage storyboard indicator (hidden in compact static preview) */}
      {!compact && (
        <div className="grid grid-cols-4 gap-px border-b bg-border/60 text-[11px]">
          {demo.stages.map((label, index) => {
            const active = index === state.stageIndex
            const completed = index < state.stageIndex || state.approved
            return (
              <div
                key={label}
                className={cn(
                  'flex items-center justify-center gap-1.5 bg-card px-2 py-1.5 transition-colors',
                  active
                    ? 'font-medium text-primary'
                    : completed
                      ? 'text-foreground/75'
                      : 'text-muted-foreground',
                )}
              >
                <span
                  className={cn(
                    'size-1.5 shrink-0 rounded-full transition-colors',
                    active
                      ? 'bg-primary ring-2 ring-primary/25'
                      : completed
                        ? 'bg-primary/60'
                        : 'bg-border',
                  )}
                />
                <span className="truncate">{label}</span>
              </div>
            )
          })}
        </div>
      )}

      {/* Split workspace: Chat column + Preview column */}
      <div
        className={cn(
          'grid min-w-0 grid-cols-1',
          compact
            ? 'sm:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]'
            : 'md:grid-cols-[minmax(0,16.5rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,20.5rem)_minmax(0,1fr)]',
        )}
      >
        {/* Chat column */}
        <div
          className={cn(
            'flex min-w-0 flex-col border-b bg-card',
            compact
              ? 'h-[12.5rem] sm:h-[15.75rem] sm:border-e sm:border-b-0'
              : 'h-[16.5rem] md:h-[24.5rem] md:border-e md:border-b-0',
          )}
        >
          <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden p-3 sm:p-3.5">
            {state.promptSent && (
              <div
                className={cn(
                  'ms-auto max-w-[92%] rounded-2xl rounded-ee-sm bg-secondary px-3 py-2 text-start text-xs leading-relaxed text-secondary-foreground',
                  animated && 'sketch-enter',
                )}
              >
                {demo.prompt}
              </div>
            )}

            {/* Agent build activity */}
            {state.buildStepsVisible > 0 && (
              <div
                className={cn(
                  'me-auto w-full max-w-[95%] rounded-xl border bg-muted/40 p-2.5 text-start text-xs',
                  animated && 'sketch-enter',
                )}
              >
                {state.commentSent ? (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <IconCheck className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{demo.buildDone}</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {demo.buildSteps
                      .slice(0, state.buildStepsVisible)
                      .map((step, i) => {
                        const done = i < state.buildStepsDone
                        return (
                          <div
                            key={step}
                            className="flex items-center gap-1.5 text-[11px]"
                          >
                            {done ? (
                              <IconCheck className="size-3.5 shrink-0 text-primary" />
                            ) : (
                              <IconLoader2
                                className={cn(
                                  'size-3.5 shrink-0 text-primary',
                                  animated && 'sketch-spin',
                                )}
                              />
                            )}
                            <span
                              className={cn(
                                'truncate',
                                done
                                  ? 'text-muted-foreground'
                                  : 'font-medium text-foreground',
                              )}
                            >
                              {step}
                            </span>
                          </div>
                        )
                      })}
                    {state.buildDone && (
                      <p className="border-t border-border/60 pt-1.5 text-[11px] font-medium text-foreground">
                        {demo.buildDone}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Pinned comment sent from the preview */}
            {state.commentSent && (
              <div
                className={cn(
                  'ms-auto max-w-[94%] space-y-1',
                  animated && 'sketch-enter',
                )}
              >
                <div className="ms-auto inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                  <IconPointer className="size-3 shrink-0" />
                  <span>{demo.pinChip}</span>
                </div>
                <div className="rounded-2xl rounded-ee-sm bg-secondary px-3 py-2 text-start text-xs leading-relaxed text-secondary-foreground">
                  {demo.comment}
                </div>
              </div>
            )}

            {/* Agent fix step */}
            {state.fixStarted && !compact && (
              <div
                className={cn(
                  'me-auto w-full max-w-[95%] rounded-xl border bg-muted/40 p-2.5 text-start text-xs',
                  animated && 'sketch-enter',
                )}
              >
                <div className="flex items-center gap-1.5 text-[11px]">
                  {state.fixDone ? (
                    <IconCheck className="size-3.5 shrink-0 text-primary" />
                  ) : (
                    <IconLoader2
                      className={cn(
                        'size-3.5 shrink-0 text-primary',
                        animated && 'sketch-spin',
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      'truncate',
                      state.fixDone
                        ? 'text-muted-foreground'
                        : 'font-medium text-foreground',
                    )}
                  >
                    {demo.fixStep}
                  </span>
                </div>
                {state.fixDone && (
                  <p className="mt-1.5 border-t border-border/60 pt-1.5 text-[11px] font-medium text-foreground">
                    {demo.fixDone}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Docked composer */}
          {!compact && (
            <div className="border-t bg-card p-2.5">
              <div className="flex min-h-[2.75rem] items-end gap-2 rounded-xl border bg-background px-2.5 py-2">
                <div className="min-w-0 flex-1 self-center text-start text-xs leading-relaxed">
                  {promptDraft ? (
                    <span className="text-foreground">
                      {promptDraft}
                      {animated && !state.composerReady && (
                        <span className="sketch-caret ms-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 bg-primary align-baseline" />
                      )}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      {demo.composerPlaceholder}
                    </span>
                  )}
                </div>
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full transition-all duration-150',
                    state.composerReady
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'bg-muted text-muted-foreground',
                    state.composerPressing && 'scale-90',
                  )}
                >
                  <IconArrowUp className="size-3.5" />
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Preview column */}
        <div
          className={cn(
            'preview-pane relative flex min-w-0 flex-col overflow-hidden p-2.5 sm:p-4',
            compact
              ? 'h-[14.25rem] sm:h-[15.75rem]'
              : 'h-[19.5rem] md:h-[24.5rem]',
          )}
        >
          <div className="relative flex min-h-0 flex-1 overflow-hidden rounded-lg border bg-card shadow-sm">
            {state.panelEmpty ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
                <span className="flex size-10 items-center justify-center rounded-xl border bg-background/80 shadow-xs">
                  <IconSparkles className="size-5 text-primary" />
                </span>
                <p className="text-xs font-medium text-foreground">
                  {demo.waitingTitle}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {demo.waitingBody}
                </p>
              </div>
            ) : (
              <>
                {/* Mini Ravand sidebar (omitted in compact preview to keep the table spacious) */}
                {!compact && (
                  <div className="hidden w-24 shrink-0 flex-col gap-1 border-e bg-sidebar p-2 sm:flex lg:w-32">
                    {state.shellReady ? (
                      <>
                        <div className="mb-1.5 flex items-center gap-1.5 px-1.5 py-1">
                          <span className="size-3.5 rounded-sm bg-primary" />
                          <span className="truncate text-[11px] font-semibold text-sidebar-foreground">
                            {demo.panel.brand}
                          </span>
                        </div>
                        {demo.panel.nav.map((item, idx) => {
                          const NavIcon = navIcons[idx]!
                          const active = idx === 1
                          return (
                            <div
                              key={item}
                              className={cn(
                                'flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px]',
                                active
                                  ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                                  : 'text-muted-foreground',
                              )}
                            >
                              <NavIcon
                                className={cn(
                                  'size-3 shrink-0',
                                  active && 'text-primary',
                                )}
                              />
                              <span className="truncate">{item}</span>
                            </div>
                          )
                        })}
                      </>
                    ) : (
                      <div className="space-y-2 p-1">
                        <div
                          className={cn(
                            'h-4 w-16 rounded-sm bg-muted',
                            animated && 'sketch-shimmer',
                          )}
                        />
                        <div
                          className={cn(
                            'h-5 w-full rounded-md bg-muted',
                            animated && 'sketch-shimmer',
                          )}
                        />
                        <div
                          className={cn(
                            'h-5 w-full rounded-md bg-muted',
                            animated && 'sketch-shimmer',
                          )}
                        />
                        <div
                          className={cn(
                            'h-5 w-4/5 rounded-md bg-muted',
                            animated && 'sketch-shimmer',
                          )}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Mini Ravand main page */}
                <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
                  {/* Page header */}
                  <div className="flex items-center justify-between gap-2">
                    {state.shellReady ? (
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {demo.panel.heading}
                        </span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {formatNumber(3)}
                        </span>
                      </div>
                    ) : (
                      <div
                        className={cn(
                          'h-4 w-24 rounded-sm bg-muted',
                          animated && 'sketch-shimmer',
                        )}
                      />
                    )}
                  </div>

                  {/* Toolbar: search + filter + target Create/New order button */}
                  <div className="flex items-center gap-1.5">
                    {state.toolbarReady ? (
                      <>
                        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-[11px] text-muted-foreground">
                          <IconSearch className="size-3 shrink-0" />
                          <span className="truncate">{demo.panel.search}</span>
                        </div>
                        {!compact && (
                          <div className="hidden items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] text-muted-foreground sm:inline-flex">
                            <IconFilter className="size-3 shrink-0" />
                            <span className="truncate">
                              {demo.panel.filter}
                            </span>
                          </div>
                        )}

                        {/* Target element with anchored cursor, selection ring & comment bubble */}
                        <div className="relative shrink-0">
                          <span
                            key={state.buttonUpdated ? 'updated' : 'initial'}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-300',
                              state.buttonUpdated
                                ? 'bg-primary text-primary-foreground shadow-xs'
                                : 'border bg-secondary text-secondary-foreground',
                              state.buttonUpdated && animated && 'sketch-flash',
                              state.elementSelected &&
                                'ring-2 ring-primary ring-offset-2 ring-offset-card',
                            )}
                          >
                            <IconPlus className="size-3 shrink-0" />
                            <span className="whitespace-nowrap">
                              {state.buttonUpdated
                                ? demo.panel.ctaAfter
                                : demo.panel.ctaBefore}
                            </span>
                          </span>

                          {/* Pin badge on selected element */}
                          {state.elementSelected && (
                            <span
                              className={cn(
                                'absolute -top-2 -end-2 z-10 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground shadow-xs',
                                animated && 'sketch-enter',
                              )}
                            >
                              {formatNumber(1)}
                            </span>
                          )}

                          {/* Animated pointer cursor anchored directly to the button */}
                          {state.cursorState !== 'hidden' && (
                            <span
                              data-state={state.cursorState}
                              className="sketch-cursor pointer-events-none absolute end-2 top-3 z-30 text-foreground drop-shadow-sm"
                            >
                              <IconPointerFilled className="size-4 rtl:-scale-x-100" />
                            </span>
                          )}

                          {/* Sketch SelectBubble anchored right beneath the button */}
                          {state.bubbleOpen && (
                            <div
                              className={cn(
                                'absolute end-0 top-full z-20 mt-2.5 flex w-52 items-end gap-1.5 rounded-[14px] border border-border/30 bg-foreground py-1.5 ps-2.5 pe-1.5 text-start text-background shadow-lg sm:w-60',
                                animated && 'sketch-enter',
                              )}
                            >
                              <span className="min-h-[1.25rem] flex-1 self-center text-[11px] leading-snug">
                                {commentDraft}
                                {animated && !state.commentSending && (
                                  <span className="sketch-caret ms-0.5 inline-block h-3 w-0.5 translate-y-0.5 bg-background align-baseline" />
                                )}
                              </span>
                              <span
                                className={cn(
                                  'flex size-5 shrink-0 items-center justify-center rounded-full transition-colors',
                                  state.commentSending
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-background text-foreground',
                                )}
                              >
                                <IconCheck className="size-3" />
                              </span>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div
                          className={cn(
                            'h-6 flex-1 rounded-md bg-muted',
                            animated && 'sketch-shimmer',
                          )}
                        />
                        <div
                          className={cn(
                            'h-6 w-16 rounded-md bg-muted',
                            animated && 'sketch-shimmer',
                          )}
                        />
                      </>
                    )}
                  </div>

                  {/* Mini data table */}
                  <div className="flex-1 overflow-hidden rounded-md border">
                    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)_auto] items-center gap-2 border-b bg-muted/50 px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground">
                      <span className="truncate">{demo.panel.columns[0]}</span>
                      <span className="truncate">{demo.panel.columns[1]}</span>
                      <span className="truncate text-end">
                        {demo.panel.columns[2]}
                      </span>
                    </div>
                    <div className="divide-y">
                      {(compact
                        ? demo.panel.rows.slice(0, 2)
                        : demo.panel.rows
                      ).map((row, rowIdx) => {
                        const ready = rowIdx < state.rowsReady
                        return (
                          <div
                            key={row.id}
                            className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)_auto] items-center gap-2 px-2.5 py-2 text-[11px]"
                          >
                            {ready ? (
                              <>
                                <span className="truncate font-mono text-muted-foreground">
                                  {formatDigits(row.id)}
                                </span>
                                <span className="truncate font-medium text-foreground">
                                  {row.customer}
                                </span>
                                <Badge
                                  variant={row.variant}
                                  className="h-5 px-1.5 text-[10px]"
                                >
                                  {row.status}
                                </Badge>
                              </>
                            ) : (
                              <>
                                <div
                                  className={cn(
                                    'h-3 w-10 rounded-xs bg-muted',
                                    animated && 'sketch-shimmer',
                                  )}
                                />
                                <div
                                  className={cn(
                                    'h-3 w-20 rounded-xs bg-muted',
                                    animated && 'sketch-shimmer',
                                  )}
                                />
                                <div
                                  className={cn(
                                    'h-4 w-12 rounded-full bg-muted',
                                    animated && 'sketch-shimmer',
                                  )}
                                />
                              </>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Floating Sketch SelectToolbar pill */}
          {state.selectMode && !compact && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
              <div
                className={cn(
                  'inline-flex max-w-full items-center gap-2 rounded-full border border-border/30 bg-foreground px-3 py-1.5 text-[11px] text-background shadow-lg',
                  animated && 'sketch-enter',
                )}
              >
                <IconPointer className="size-3.5 shrink-0" />
                <span className="truncate">
                  {state.elementSelected ? demo.selectActive : demo.selectHint}
                </span>
              </div>
            </div>
          )}

          {/* Approved confirmation pill */}
          {state.approved && !compact && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
              <div
                className={cn(
                  'inline-flex max-w-full items-center gap-2 rounded-full border border-primary/30 bg-card/95 px-3 py-1.5 text-[11px] shadow-md backdrop-blur-xs',
                  animated && 'sketch-enter',
                )}
              >
                <IconCircleCheck className="size-4 shrink-0 text-primary" />
                <span className="font-semibold text-foreground">
                  {demo.approved}
                </span>
                <span className="hidden text-border sm:inline">·</span>
                <span className="hidden truncate text-muted-foreground sm:inline">
                  {demo.approvedNote}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  if (compact) {
    return frame
  }

  return (
    <figure ref={rootRef} className="playground">
      <figcaption className="sr-only">{demo.caption}</figcaption>
      {frame}
    </figure>
  )
}
