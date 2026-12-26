// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
// Structure adapted from Vercel AI Elements web-preview (Apache-2.0).
import type { PreviewReport } from '../../shared/protocol.ts'
import type { FromPreview, ToPreview } from '../../shared/selector-protocol.ts'
import type { useBeforeSlot } from './use-before-slot'
import type { TrayHandle } from './use-tray'

import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { formatNumber } from '@/lib/intl'
import { readPref, writePref } from '@/lib/prefs'
import { EASE, FADE, INSTANT, useTransitionFor } from '@/lib/motion'
import { Spinner } from '@bonyad/ui/spinner'

import { versionRoute } from './preview-route'
import {
  type DesktopWidth,
  type Device,
  PreviewToolbar,
} from './PreviewToolbar'
import { SelectionOverlays } from './SelectionOverlays'
import { usePreviewSelection } from './use-preview-selection'
import { tx } from '@/lib/i18n'

const DEVICE_SIZE = {
  tablet: { width: 820, height: 1180 },
  mobile: { width: 390, height: 844 },
}

interface Frame {
  key: string
  src: string
  view: number | 'live'
}

export function PreviewPane({
  url,
  visible,
  restored,
  writes,
  edits,
  lastEnd,
  onCheck,
  chatId,
  running,
  headTurn,
  tray,
  slot,
  active,
  canSelect,
  sender,
  onRestore,
}: {
  chatId: string | null
  running: boolean
  headTurn: number
  tray: TrayHandle
  url: string
  visible: boolean
  restored: number
  writes: number
  edits: number
  lastEnd: { n: number; writes: number; turn: number }
  onCheck?: () => Promise<PreviewReport>
  slot: Pick<
    ReturnType<typeof useBeforeSlot>,
    'shown' | 'busy' | 'error' | 'show' | 'hide'
  >
  active: boolean
  canSelect: boolean
  sender: { disabled: boolean; run(): void }
  onRestore?: (turn: number) => void
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState<DesktopWidth | null>(null)
  const [device, setDevice] = useState<Device>('desktop')
  const [real, setReal] = useState(false)
  const [size, setSize] = useState({ width: 1440, height: 900 })
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [visible])
  const desktopWidth = chosen ?? (size.width < 700 ? 1280 : 1440)
  // The page sees a real phone or tablet width, so its own responsive layout applies.
  const logicalWidth =
    device !== 'desktop'
      ? DEVICE_SIZE[device].width
      : desktopWidth === 'panel'
        ? size.width
        : desktopWidth
  const fit = Math.max(size.width / logicalWidth, 0.01)
  const scale =
    device !== 'desktop'
      ? Math.min(fit, 1)
      : desktopWidth === 'panel' || real
        ? 1
        : fit
  const height =
    device === 'desktop'
      ? size.height
      : Math.min(size.height, DEVICE_SIZE[device].height * scale)
  const [checking, setChecking] = useState(false)
  const [status, setStatus] = useState<string[]>([])
  const [checkFailed, setCheckFailed] = useState(false)
  async function check() {
    if (!onCheck) return
    setChecking(true)
    setStatus([])
    try {
      const report = await onCheck()
      const count =
        report.buildErrors.length +
        report.runtimeErrors.length +
        report.consoleErrors.length
      setCheckFailed(!report.ok)
      setStatus(
        report.ok
          ? [tx('پیش‌نمایش سالم است', 'The preview is healthy')]
          : [
              tx(`${formatNumber(count)} خطا`, `${formatNumber(count)} errors`),
              ...(report.timedOut
                ? [tx('زمان بررسی تمام شد', 'Check timed out')]
                : []),
              ...(report.empty
                ? [tx('پیش‌نمایش خالی است', 'The preview is empty')]
                : []),
            ],
      )
    } catch {
      setCheckFailed(true)
      setStatus([
        tx('بررسی انجام نشد. دوباره تلاش کنید.', 'Checking failed. Try again.'),
      ])
    } finally {
      setChecking(false)
    }
  }
  const [reload, setReload] = useState(0)
  const frames = useRef(new Map<string, HTMLIFrameElement>())
  const { shown } = slot
  const origin = new URL(url, location.href).origin
  const selecting = tray.selecting
  const route = tray.route
  const [hard, setHard] = useState(0)
  // A frame opens at the route shown when it was created; later navigation inside it does not
  // reload it.
  const frameKey = `${url}|${reload}-${hard}-${shown?.turn ?? 'live'}`
  const [opened, setOpened] = useState({ frameKey, route })
  if (opened.frameKey !== frameKey) setOpened({ frameKey, route })
  const openedRoute = opened.frameKey === frameKey ? opened.route : route
  const preview = useMemo<Frame>(() => {
    const view = shown?.turn ?? 'live'
    return {
      key: `${reload}-${hard}-${view}`,
      view,
      src: `${url}${shown ? '.before' : ''}${versionRoute(openedRoute, shown?.turn)}`,
    }
  }, [url, shown, reload, hard, openedRoute])
  useEffect(() => {
    if (!active || shown?.mode !== 'view') return
    // An open menu or dialog has already taken its Escape (defaultPrevented).
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !document.querySelector('[role=alertdialog]')
      ) {
        event.preventDefault()
        void slot.hide()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [active, shown, slot])
  const [loadedKey, setLoadedKey] = useState('')
  // The frame on screen; a hard reload loads the next one hidden on top and swaps when it is ready.
  const [current, setCurrent] = useState<Frame | null>(null)
  const [leaving, setLeaving] = useState<Frame | null>(null)
  const currentRef = useRef(current)
  const leavingTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pending =
    !!current && current.key !== preview.key && current.view === preview.view
  const under = pending
    ? current
    : leaving?.view === preview.view
      ? leaving
      : null
  const visibleKey = useRef(preview.key)
  useLayoutEffect(() => {
    visibleKey.current = pending ? current.key : preview.key
  })
  const loading = current?.key !== preview.key
  const fadeIn = useTransitionFor(FADE.in)
  const fadeOut = useTransitionFor(FADE.out)
  const crossfade = useTransitionFor({ duration: 0.18, ease: EASE.out })
  const reduced = useReducedMotion()
  const swap = useCallback((next: Frame) => {
    const prev = currentRef.current
    if (prev && prev.key !== next.key && prev.view === next.view) {
      setLeaving(prev)
      clearTimeout(leavingTimer.current)
      leavingTimer.current = setTimeout(() => setLeaving(null), 260)
    }
    currentRef.current = next
    setCurrent(next)
  }, [])
  useEffect(() => () => clearTimeout(leavingTimer.current), [])
  useEffect(() => {
    if (current?.key === preview.key) return
    const timer = setTimeout(() => swap(preview), 8000)
    return () => clearTimeout(timer)
  }, [preview, current?.key, swap])
  const post = useCallback(
    (message: ToPreview) =>
      frames.current
        .get(visibleKey.current)
        ?.contentWindow?.postMessage(message, origin),
    [origin],
  )
  const [flash, setFlash] = useState(() => readPref('sketch.flash') !== '0')
  useEffect(() => {
    writePref('sketch.flash', flash ? '1' : '0')
    post({ type: 'sketch:flash', enabled: flash })
  }, [flash, post])
  useEffect(
    () => post({ type: 'sketch:quiet', quiet: running }),
    [running, post],
  )
  // HMR carries edits; remount only when it did not (restore, or a turn whose writes never landed).
  const hmr = useRef({ updates: 0, bad: false, loadWrites: 0, loadEnd: 0 })
  const liveWrites = useRef(writes)
  useLayoutEffect(() => {
    liveWrites.current = writes
  })
  useEffect(() => {
    if (running)
      hmr.current = { updates: 0, bad: false, loadWrites: 0, loadEnd: 0 }
  }, [running])
  const hmrSeq = useRef(0)
  const handledEdits = useRef(edits)
  useEffect(() => {
    if (edits === handledEdits.current) return
    handledEdits.current = edits
    const before = hmrSeq.current
    // An edit HMR cannot apply leaves no message behind; only a fresh document shows it.
    const timer = setTimeout(() => {
      if ((hmrSeq.current === before || hmr.current.bad) && currentRef.current)
        setHard((n) => n + 1)
    }, 1500)
    return () => clearTimeout(timer)
  }, [edits])
  const lastRestored = useRef(restored)
  useEffect(() => {
    if (restored === lastRestored.current) return
    lastRestored.current = restored
    if (currentRef.current) setHard((n) => n + 1)
  }, [restored])
  const handledEnd = useRef(lastEnd.n)
  useEffect(() => {
    if (lastEnd.n === handledEnd.current) return
    handledEnd.current = lastEnd.n
    // The last update message can trail turn_end by a moment.
    const timer = setTimeout(() => {
      const seen = hmr.current
      if (
        seen.loadEnd < lastEnd.n &&
        lastEnd.writes > seen.loadWrites &&
        // The first page replaces an empty scaffold; routes built at module level need a fresh load.
        (seen.updates === 0 || seen.bad || lastEnd.turn === 1) &&
        currentRef.current
      )
        setHard((n) => n + 1)
      hmr.current = { updates: 0, bad: false, loadWrites: 0, loadEnd: 0 }
    }, 1500)
    return () => clearTimeout(timer)
  }, [lastEnd])
  const selection = usePreviewSelection({
    tray,
    livePreview: shown === null,
    canSelect,
    post,
    scale,
    logicalWidth,
    height,
    sender,
  })
  useEffect(() => {
    const message = (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        !event.data ||
        typeof event.data !== 'object'
      )
        return
      const from = [...frames.current].find(
        ([, el]) => el.contentWindow === event.source,
      )?.[0]
      // The outgoing frame stays mounted under the new one; only the visible or incoming frame speaks.
      if (!from || (from !== preview.key && !(pending && from === current.key)))
        return
      const value = event.data as FromPreview
      if (value.type === 'sketch:ready') {
        const send = (message: ToPreview) =>
          (event.source as Window).postMessage(message, origin)
        selection.syncSelection(send)
        send({ type: 'sketch:scale', scale })
        send({ type: 'sketch:pins', visible: !selection.pinsHidden })
        send({ type: 'sketch:navigate', path: route })
        send({ type: 'sketch:flash', enabled: flash })
        send({ type: 'sketch:quiet', quiet: running })
        hmrSeq.current++
        // A fresh document includes completed turns replayed before its handshake too.
        hmr.current = {
          updates: 0,
          bad: false,
          loadWrites: liveWrites.current,
          loadEnd: lastEnd.n,
        }
        if (from === preview.key) swap(preview)
      } else if (value.type === 'sketch:hmr') {
        hmrSeq.current++
        if (value.phase === 'update' || value.phase === 'reload') {
          hmr.current = {
            ...hmr.current,
            updates: hmr.current.updates + 1,
            bad: false,
          }
        } else if (value.phase === 'error' || value.phase === 'disconnected')
          hmr.current.bad = true
      } else if (
        value.type === 'sketch:route' &&
        typeof value.path === 'string'
      )
        tray.onPreviewMessage({ ...value, path: versionRoute(value.path) })
      else selection.onMessage(value)
    }
    window.addEventListener('message', message)
    return () => window.removeEventListener('message', message)
  })
  useEffect(() => post({ type: 'sketch:scale', scale }), [scale, post])
  const compareDisabled =
    !visible ||
    running ||
    headTurn < 2 ||
    selecting ||
    slot.busy ||
    !chatId ||
    shown?.mode === 'view'
  const statusParts = [
    checking ? tx('در حال بررسی…', 'Checking…') : '',
    ...status,
    tray.notice,
    slot.error,
  ].filter(Boolean)
  return (
    <section
      aria-label={tx('پیش‌نمایش', 'Preview')}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-sidebar"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <PreviewToolbar
          visible={visible}
          url={url}
          route={route}
          slot={slot}
          running={running}
          selecting={selecting}
          canSelect={canSelect}
          compareDisabled={compareDisabled}
          flash={flash}
          real={real}
          device={device}
          desktopWidth={desktopWidth}
          checking={checking}
          statusParts={statusParts}
          statusDanger={!!slot.error || (status.length > 0 && checkFailed)}
          onReload={() => setReload((n) => n + 1)}
          onToggleFlash={() => setFlash((value) => !value)}
          onCheck={() => void check()}
          onDevice={setDevice}
          onDesktopWidth={(width) => {
            setChosen(width)
            setDevice('desktop')
          }}
          onToggleReal={() => setReal((value) => !value)}
          onToggleSelecting={() => tray.setSelecting(!selecting)}
          onRestore={onRestore}
        />
        <div
          ref={viewport}
          className="min-h-0 flex-1 p-3"
          style={{
            overflowX:
              device === 'desktop' && (desktopWidth === 'panel' || real)
                ? 'auto'
                : 'hidden',
            overflowY: 'hidden',
          }}
        >
          {visible ? (
            <div
              className="relative mx-auto overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border"
              style={{ width: logicalWidth * scale, height }}
            >
              {[under, preview].map((frame) => {
                if (!frame) return null
                const isNew = frame.key === preview.key
                const shownNow = current?.key === frame.key
                const layered = !!under
                return (
                  <m.iframe
                    key={frame.key}
                    ref={(element: HTMLIFrameElement | null) => {
                      if (element) frames.current.set(frame.key, element)
                      else frames.current.delete(frame.key)
                    }}
                    title={tx('پیش‌نمایش', 'Preview')}
                    data-testid={isNew ? 'preview-frame' : undefined}
                    className="border-0 bg-background"
                    initial={{
                      opacity: isNew && layered ? 0 : isNew ? 0.4 : 1,
                    }}
                    animate={{
                      opacity:
                        !isNew || shownNow
                          ? 1
                          : layered
                            ? 0
                            : loadedKey === frame.key
                              ? 1
                              : 0.4,
                    }}
                    transition={
                      layered
                        ? reduced
                          ? INSTANT
                          : crossfade
                        : !shownNow && loadedKey !== frame.key
                          ? fadeOut
                          : fadeIn
                    }
                    onLoad={() => setLoadedKey(frame.key)}
                    style={{
                      width: logicalWidth,
                      height: height / scale,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top right',
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      pointerEvents:
                        layered && !(pending && !isNew) ? 'none' : undefined,
                    }}
                    src={frame.src}
                  />
                )
              })}
              {loading && (
                <Spinner className="absolute end-2 top-2 text-muted-foreground" />
              )}
              <SelectionOverlays {...selection.overlays} />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {tx(
                'پیش‌نمایش اینجا نمایش داده می‌شود.',
                'The preview shows up here.',
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
