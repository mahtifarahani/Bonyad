import type {
  AnchorRect,
  FromPreview,
  ToPreview,
} from '../../shared/selector-protocol'
import type { SelectionOverlaysProps } from './SelectionOverlays'
import type { TrayHandle } from './use-tray'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useHotkey } from '@tanstack/react-hotkeys'
import { toast } from 'sonner'

import { SHORTCUT_GROUP, SHORTCUTS } from '@/lib/shortcuts'
import { tx } from '@/lib/i18n'

export function usePreviewSelection({
  tray,
  livePreview,
  canSelect,
  post,
  scale,
  logicalWidth,
  height,
  sender,
}: {
  tray: TrayHandle
  livePreview: boolean
  canSelect: boolean
  post(message: ToPreview): void
  scale: number
  logicalWidth: number
  height: number
  sender: { disabled: boolean; run(): void }
}) {
  const selecting = tray.selecting
  const [anchors, setAnchors] = useState<{
    items: { n: number; rect: AnchorRect }[]
    active?: AnchorRect
  }>({ items: [] })
  const [pinsHidden, setPinsHidden] = useState(false)
  const [bubble, setBubble] = useState<{ n: number; created: boolean } | null>(
    null,
  )
  const [draft, setDraft] = useState('')
  const live = useRef({ bubble, draft, items: tray.items, tray, livePreview })
  const bubbleSeen = useRef(false)
  const typed = useRef(false)
  // Leaving select mode keeps the open bubble's note and closes it. The note is saved before
  // `live` moves to this render, while it still holds the bubble that was open.
  const [wasSelecting, setWasSelecting] = useState(selecting)
  if (wasSelecting !== selecting) {
    setWasSelecting(selecting)
    if (!selecting) setBubble(null)
  }
  useLayoutEffect(() => {
    if (selecting) return
    const { bubble: open, draft: note, tray: handle } = live.current
    if (open && typed.current) handle.setNote(open.n, note)
  }, [selecting])
  useLayoutEffect(() => {
    live.current = { bubble, draft, items: tray.items, tray, livePreview }
  })
  const [peek, setPeek] = useState<{ n: number; rect?: AnchorRect } | null>(
    null,
  )
  const peekTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  function peekAt(next: { n: number; rect?: AnchorRect } | null) {
    clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => setPeek(next), next ? 150 : 100)
  }
  useEffect(() => () => clearTimeout(peekTimer.current), [])
  const commitBubble = useCallback(() => {
    const { bubble: open, draft: note, tray: handle } = live.current
    if (open && typed.current) handle.setNote(open.n, note)
  }, [])
  const openBubble = useCallback(
    (n: number, created: boolean) => {
      commitBubble()
      bubbleSeen.current = false
      typed.current = false
      setDraft(
        created
          ? ''
          : (live.current.items.find((item) => item.n === n)?.note ?? ''),
      )
      setBubble({ n, created })
    },
    [commitBubble],
  )
  function onMessage(value: FromPreview) {
    if (value.type === 'sketch:anchors')
      setAnchors({ items: value.items, active: value.active })
    else if (livePreview) {
      if (value.type === 'sketch:retract') setBubble(null)
      if (value.type === 'sketch:pin') {
        if (value.phase === 'hover') peekAt({ n: value.n, rect: value.rect })
        else if (value.phase === 'leave') peekAt(null)
        else {
          clearTimeout(peekTimer.current)
          setPeek(null)
          tray.focusItem(value.n, { edit: true })
        }
      }
      if (value.type === 'sketch:selected' && !value.add && !value.replace) {
        openBubble(live.current.items.length + 1, true)
      }
      tray.onPreviewMessage(value)
    }
  }
  useHotkey(SHORTCUTS.selectMode, () => tray.setSelecting(!selecting), {
    enabled: canSelect,
    requireReset: true,
    meta: { name: tx('حالت انتخاب', 'Selection mode'), group: SHORTCUT_GROUP },
  })
  // While selecting, the arrows, Mod+Enter and Escape are the selection's own keys (as a grid's
  // are), sent on to the preview with their alt state: not shortcuts the `?` dialog lists.
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (
        selecting &&
        canSelect &&
        !(
          event.target instanceof Element &&
          event.target.closest(
            'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
          )
        )
      ) {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault()
          post({
            type: 'sketch:key',
            key: event.key === 'ArrowUp' ? 'up' : 'down',
            alt: event.altKey,
          })
          return
        }
        if (
          event.key === 'Enter' &&
          (event.metaKey || event.ctrlKey) &&
          !sender.disabled
        ) {
          event.preventDefault()
          sender.run()
          return
        }
        if (
          event.key === 'Escape' &&
          !live.current.bubble &&
          !event.defaultPrevented &&
          !document.querySelector('[role=alertdialog]')
        ) {
          event.preventDefault()
          tray.setSelecting(false)
          return
        }
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })
  // `to` lets the handshake answer the frame that said ready, not the visible one.
  const syncSelection = (to: (message: ToPreview) => void = post) => {
    to({
      type: selecting && canSelect ? 'sketch:activate' : 'sketch:deactivate',
    })
    if (livePreview) to(tray.markers)
  }
  useEffect(syncSelection, [selecting, canSelect, tray, post, livePreview])
  const setTrayWidth = tray.setWidth
  useEffect(() => setTrayWidth(logicalWidth), [setTrayWidth, logicalWidth])
  const focusReq = tray.focusReq
  useEffect(() => {
    if (focusReq && livePreview) post({ type: 'sketch:focus', n: focusReq.n })
  }, [focusReq, livePreview, post])
  useEffect(() => {
    if (focusReq?.edit && live.current.livePreview)
      openBubble(focusReq.n, false)
  }, [focusReq, openBubble])
  useEffect(() => {
    if (!bubble) return
    const exists = tray.items.some((item) => item.n === bubble.n)
    if (exists) bubbleSeen.current = true
    else if (bubbleSeen.current) setBubble(null)
  }, [bubble, tray.items])
  useEffect(() => {
    if (!bubble) return
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-testid=select-bubble]')
      )
        return
      commitBubble()
      setBubble(null)
    }
    document.addEventListener('pointerdown', outside, true)
    return () => document.removeEventListener('pointerdown', outside, true)
  }, [bubble, commitBubble])
  function cancelBubble() {
    const { bubble: open, items, tray: handle } = live.current
    if (open?.created && !items.find((item) => item.n === open.n)?.note)
      handle.remove(open.n)
    setBubble(null)
  }
  function clearAll() {
    const saved = live.current.items
    if (!saved.length) return
    setBubble(null)
    tray.discard()
    toast(tx('یادداشت‌ها پاک شد', 'Notes cleared'), {
      action: {
        label: tx('بازگرداندن', 'Restore'),
        onClick: () => tray.restore(saved),
      },
    })
  }
  const overlays: SelectionOverlaysProps = {
    active: selecting && canSelect,
    count: tray.items.length,
    pinsHidden,
    sendDisabled: sender.disabled,
    onTogglePins: () => {
      post({ type: 'sketch:pins', visible: pinsHidden })
      setPinsHidden(!pinsHidden)
    },
    onClear: clearAll,
    onSend: sender.run,
    onClose: () => tray.setSelecting(false),
    peek,
    bubble,
    markers: tray.markers.markers,
    hasItem: (n) => tray.items.some((item) => item.n === n),
    anchors,
    scale,
    logicalWidth,
    height,
    draft,
    onDraftChange: (value) => {
      typed.current = true
      setDraft(value)
    },
    onSave: () => {
      commitBubble()
      setBubble(null)
    },
    onCancel: cancelBubble,
    onRetarget: (key) => post({ type: 'sketch:key', key, alt: true }),
  }
  return { onMessage, pinsHidden, syncSelection, overlays }
}
