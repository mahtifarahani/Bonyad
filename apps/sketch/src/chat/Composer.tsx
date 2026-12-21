// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type { ComposerChip } from './tile-kinds'
import type { ClipboardEvent, ReactNode } from 'react'

import { AnimatePresence } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { Icon } from '@/components/Icon/Icon'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '@bonyad/ui/input-group'
import { Kbd } from '@bonyad/ui/kbd'
import { Spinner } from '@bonyad/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { Tile } from './Tile'
import { tx } from '@/lib/i18n'

export function Composer({
  variant,
  value,
  onValueChange,
  running,
  onSend,
  onStop,
  chips = [],
  allowEmpty = false,
  blockedReason,
  toolbar,
  onPaste,
  pickers,
  select,
  dragging = false,
}: {
  variant: 'start' | 'docked'
  value: string
  onValueChange(value: string): void
  running: boolean
  onSend(text: string): Promise<void>
  onStop?(): void
  chips?: ComposerChip[]
  allowEmpty?: boolean
  blockedReason?: string
  toolbar?: ReactNode
  onPaste?(e: ClipboardEvent<HTMLTextAreaElement>): void
  pickers?: ReactNode
  select?: { pressed: boolean; disabled: boolean; onToggle(): void }
  dragging?: boolean
}) {
  const [sending, setSending] = useState(false)
  const [stopping, setStopping] = useState(false)
  const [multiline, setMultiline] = useState(false)
  const busy = useRef(false)
  const stopBusy = useRef(false)
  const root = useRef<HTMLDivElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const start = variant === 'start'
  const expanded = start || multiline || chips.length > 0 || !!blockedReason
  const ready = !!(value.trim() || allowEmpty) && !blockedReason && !sending

  // A run that starts or ends clears the stopping state.
  const [stoppingFor, setStoppingFor] = useState(running)
  if (stoppingFor !== running) {
    setStoppingFor(running)
    setStopping(false)
  }
  useEffect(() => {
    stopBusy.current = false
  }, [running])
  useLayoutEffect(() => {
    const measure = () => {
      const field = textarea.current
      const box = root.current
      if (!field || !box) return
      // Measure against the pill's available width, not the expanded card (avoids wrap oscillation).
      const canvas = document.createElement('canvas').getContext('2d')!
      canvas.font = getComputedStyle(field).font
      const width =
        box.clientWidth -
        68 -
        (toolbar ? 36 : 0) -
        (select ? 36 : 0) -
        (running ? 44 : 0)
      setMultiline(
        value.includes('\n') || canvas.measureText(value).width > width,
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (root.current) observer.observe(root.current)
    return () => observer.disconnect()
  }, [value, toolbar, select, running])

  async function send() {
    if (!ready || busy.current) return
    busy.current = true
    setSending(true)
    const submitted = value
    try {
      await onSend(submitted.trim())
      // Do not lose text typed while the request is in flight.
      if (textarea.current?.value === submitted) onValueChange('')
    } catch {
      // The caller owns the inline error; keep the draft for retry.
    } finally {
      busy.current = false
      setSending(false)
    }
  }
  return (
    <div
      className={
        start
          ? 'w-full'
          : 'shrink-0 overflow-x-hidden [scrollbar-gutter:stable_both-edges]'
      }
    >
      <div
        className={
          start ? 'sketch-playground w-full' : 'chat-column w-full pb-3 pt-2'
        }
      >
        <div
          ref={root}
          style={{ borderRadius: start ? 20 : expanded ? 20 : 26 }}
          className={
            start
              ? 'rounded-2xl border border-border/80 bg-card text-foreground shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15'
              : `border border-input bg-card text-foreground shadow-xs transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15 ${expanded ? 'rounded-[20px]' : 'rounded-full'}`
          }
        >
          <InputGroup
            data-testid="composer"
            data-size={variant}
            data-expanded={expanded}
            className={`gap-x-1 gap-y-0 rounded-[inherit] px-2 ${expanded ? 'py-2' : 'py-[7px]'}`}
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto minmax(0, 1fr) auto',
              background: 'transparent',
              border: 0,
              boxShadow: 'none',
              opacity: 1,
            }}
          >
            {chips.length > 0 && (
              <InputGroupAddon
                align="block-start"
                className={`col-span-3 items-start overflow-y-auto px-1 pb-2 pt-1 [overflow-anchor:none] ${start ? 'max-h-[232px]' : 'max-h-[188px]'}`}
              >
                <ul
                  data-testid="composer-tiles"
                  aria-label={tx(
                    'پیوست‌ها و یادداشت‌ها',
                    'Attachments and notes',
                  )}
                  className="flex w-full flex-wrap gap-2"
                >
                  <AnimatePresence initial={false}>
                    {chips.map((chip) => (
                      <Tile
                        key={chip.key}
                        chip={chip}
                        size={start ? 'md' : 'sm'}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              </InputGroupAddon>
            )}
            <InputGroupTextarea
              ref={textarea}
              rows={start ? 2 : 1}
              placeholder={tx(
                'صفحه‌ای را که می‌خواهید توصیف کنید…',
                'Describe the page you want…',
              )}
              value={value}
              onChange={(event) => onValueChange(event.target.value)}
              onPaste={onPaste}
              className={
                start
                  ? 'col-span-3 min-h-16 max-h-[280px] px-3 pb-2 pt-2 text-base leading-[1.6] placeholder:text-muted-foreground/70'
                  : expanded
                    ? 'col-span-3 min-h-6 max-h-[200px] px-2 pb-3 pt-1 text-sm leading-6 placeholder:text-muted-foreground/70'
                    : 'col-start-2 row-start-1 min-h-6 max-h-[200px] px-1 py-0 text-sm leading-6 placeholder:truncate placeholder:text-muted-foreground/70'
              }
              style={{ fieldSizing: 'content', boxShadow: 'none' }}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing &&
                  event.keyCode !== 229
                ) {
                  event.preventDefault()
                  void send()
                }
              }}
            />
            {blockedReason && (
              <div
                data-testid="composer-blocked"
                className="col-span-3 flex items-start gap-1 px-2 pb-2 text-xs text-muted-foreground"
              >
                <Icon name="info" size={12} className="mt-1 shrink-0" />
                {blockedReason}
              </div>
            )}
            <div
              className={
                expanded
                  ? 'col-span-2 flex min-w-0 items-center gap-1'
                  : 'col-start-1 row-start-1 flex items-center'
              }
            >
              <fieldset disabled={!!blockedReason} className="contents">
                {toolbar}
              </fieldset>
              {start && pickers}
            </div>
            <div
              className={
                expanded
                  ? 'col-start-3 flex items-center gap-2'
                  : 'col-start-3 row-start-1 flex items-center gap-2'
              }
            >
              {!start && select && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <InputGroupButton
                        size="icon-sm"
                        aria-label={tx('حالت انتخاب', 'Selection mode')}
                        aria-pressed={select.pressed}
                        disabled={select.disabled}
                        onClick={select.onToggle}
                        className={
                          select.pressed
                            ? 'rounded-full bg-accent text-foreground'
                            : 'rounded-full text-muted-foreground'
                        }
                      />
                    }
                  >
                    <Icon name="select" />
                  </TooltipTrigger>
                  <TooltipContent>
                    {tx('حالت انتخاب', 'Selection mode')} <Kbd>V</Kbd>
                  </TooltipContent>
                </Tooltip>
              )}
              {running && (
                <InputGroupButton
                  data-testid="composer-stop"
                  size="icon-sm"
                  aria-label={tx('توقف', 'Stop')}
                  disabled={stopping}
                  className="size-9 rounded-full border border-input bg-background text-foreground"
                  onClick={() => {
                    if (stopBusy.current) return
                    stopBusy.current = true
                    setStopping(true)
                    onStop?.()
                  }}
                >
                  {stopping ? <Spinner /> : <Icon name="stop" />}
                </InputGroupButton>
              )}
              {(!running || value.trim() || allowEmpty) && (
                <InputGroupButton
                  data-testid="composer-send"
                  size="icon-sm"
                  aria-label={tx('ارسال', 'Send')}
                  disabled={!ready}
                  className={`size-9 rounded-full disabled:opacity-100 ${ready ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-accent text-muted-foreground'}`}
                  onClick={() => void send()}
                >
                  {sending ? (
                    <Spinner />
                  ) : (
                    <Icon
                      name="send"
                      size={20}
                      className="[stroke-width:2.25]"
                    />
                  )}
                </InputGroupButton>
              )}
            </div>
          </InputGroup>
        </div>
        {dragging && (
          <div
            data-testid="drop-overlay"
            className="pointer-events-none absolute inset-3 z-30 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-background/95 text-muted-foreground"
          >
            <Icon name="upload" size={24} />
            <span className="text-base font-medium">
              {tx('فایل را اینجا رها کنید', 'Drop the file here')}
            </span>
            <span className="text-sm text-muted-foreground">
              {tx(
                'سواگر، اکسل، پی‌دی‌اف، تصویر یا متن',
                'Swagger, Excel, PDF, image or text',
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
