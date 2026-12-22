import type { SelectionRef, TrayItem } from '../../shared/protocol.ts'
import type {
  FromPreview,
  PickedRef,
  ToPreview,
} from '../../shared/selector-protocol.ts'
import type { ChatState } from './chat-state'
import type { ComposerChip } from './tile-kinds'
import type { Sent, TrayAction } from './tray-state'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { api } from '@/lib/api'

import { validPick, validTextEdit } from './preview-message'
import { trayItemTile } from './tile-kinds'
import { sentMarkers, trayReducer } from './tray-state'
import { tx } from '@/lib/i18n'

const EMPTY_ITEMS: TrayItem[] = []
export interface TrayHandle {
  chips: ComposerChip[]
  items: TrayItem[]
  clear(o?: { keepFiles?: boolean }): void
  discard(): void
  restore(items: TrayItem[]): void
  setNote(n: number, note: string): void
  remove(n: number): void
  setWidth(width: number): void
  focusReq: { n: number; nonce: number; edit: boolean } | null
  focusItem(n: number, o?: { edit?: boolean }): void
  showSent(
    turn: number,
    items: TrayItem[],
    n: number,
    outcomes?: Map<number, boolean>,
  ): void
  selecting: boolean
  setSelecting(on: boolean): void
  onPreviewMessage(message: FromPreview): void
  markers: Extract<ToPreview, { type: 'sketch:markers' }>
  notice: string
  route: string
  turnStart: number
}

export function useTray(
  id: string | null,
  {
    running,
    headTurn,
    events,
  }: { running: boolean; headTurn: number; events: ChatState },
): TrayHandle {
  const [saved, setSaved] = useState<{
    id: string | null
    items: TrayItem[]
    loaded: boolean
    dirty: boolean
  }>({ id, items: [], loaded: false, dirty: false })
  const [selecting, select] = useState(false)
  const [notice, setNotice] = useState('')
  const [route, setRoute] = useState('/')
  // A sent message the PM opened from the transcript; later events still apply on top of it.
  const [shown, setShown] = useState<{
    id: string | null
    seq: number
    sent: Sent
  } | null>(null)
  const [snaps, setSnaps] = useState<Record<string, 'pending' | 'failed'>>({})
  const [focusReq, setFocusReq] = useState<TrayHandle['focusReq']>(null)
  const width = useRef(1440)
  const lastPick = useRef<{ pickId: string; refId: string; at: number } | null>(
    null,
  )
  // Per chat: when it was opened (older tray events are ignored), the last event applied and
  // actions taken before the saved tray loaded. Reset before any effect of the new chat runs.
  const lifecycle = useRef({
    id,
    since: 0,
    seq: 0,
    pending: [] as TrayAction[],
  })
  useLayoutEffect(() => {
    lifecycle.current = { id, since: Date.now(), seq: 0, pending: [] }
  }, [id])
  const writes = useRef(Promise.resolve())
  // A new chat starts with a clean tray until its saved one loads.
  const [trayFor, setTrayFor] = useState(id)
  if (trayFor !== id) {
    setTrayFor(id)
    select(false)
    setNotice('')
    setRoute('/')
    setShown(null)
    setSnaps({})
    setFocusReq(null)
    setSaved({ id, items: [], loaded: false, dirty: false })
  }
  const items = saved.id === id ? saved.items : EMPTY_ITEMS
  const loaded = saved.id === id && saved.loaded

  // A snapshot answered after its message went out belongs to the sent item; the server owns that file now.
  const sentRefs = useRef(new Set<string>())
  const itemsRef = useRef(items)
  useLayoutEffect(() => {
    itemsRef.current = items
  })
  const dropFiles = useCallback(
    (ids: string[]) => {
      for (const attachment of ids)
        if (id) void api.deleteFile(id, attachment).catch(() => {})
    },
    [id],
  )
  const dispatch = useCallback(
    (action: TrayAction, o?: { keepFiles?: boolean }) => {
      if (!loaded) {
        lifecycle.current.pending.push(action)
        return
      }
      if (!o?.keepFiles && action.type !== 'shot' && action.type !== 'note') {
        // An unsent selection screenshot must never be announced to the model.
        const kept = new Set(
          trayReducer(itemsRef.current, action).flatMap(
            (item) => item.shot?.attachment ?? [],
          ),
        )
        dropFiles(
          itemsRef.current
            .flatMap((item) => item.shot?.attachment ?? [])
            .filter((a) => !kept.has(a)),
        )
      }
      setSaved((current) =>
        current.id === id
          ? {
              ...current,
              items: trayReducer(current.items, action),
              dirty: true,
            }
          : current,
      )
    },
    [id, loaded, dropFiles],
  )
  useEffect(() => {
    let active = true
    if (id)
      void api
        .tray(id)
        .then((items) => {
          if (!active) return
          const pending = lifecycle.current.pending.splice(0)
          setSaved({
            id,
            items: pending.reduce(trayReducer, items),
            loaded: true,
            dirty: pending.length > 0,
          })
        })
        .catch(() => {
          if (active)
            setNotice(
              tx(
                'دریافت موارد انتخاب‌شده انجام نشد.',
                'Could not load the selected items.',
              ),
            )
        })
    return () => {
      active = false
    }
  }, [id])
  useEffect(() => {
    if (!id || !loaded || !saved.dirty) return
    let active = true
    const timer = setTimeout(() => {
      writes.current = writes.current
        .then(() => api.saveTray(id, items))
        .catch(() => {
          if (active)
            setNotice(
              tx(
                'ذخیرهٔ موارد انتخاب‌شده انجام نشد.',
                'Could not save the selected items.',
              ),
            )
        })
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [id, loaded, saved.dirty, items])
  const sent = useMemo(
    () =>
      shown?.id === id
        ? sentMarkers(events.trayEvents, events.outcomes, shown.sent, shown.seq)
        : sentMarkers(events.trayEvents, events.outcomes),
    [events.trayEvents, events.outcomes, shown, id],
  )
  const turnStart =
    events.trayEvents.findLast((event) => event.type === 'turn_start')?.seq ?? 0
  // Live restores and manual edits change the tray; events replayed before this mount do not.
  useEffect(() => {
    if (saved.id !== id) return
    for (const event of events.trayEvents) {
      if (event.type !== 'restored' && event.type !== 'manual_edit') continue
      if (event.seq <= lifecycle.current.seq) continue
      lifecycle.current.seq = event.seq
      if (event.at < lifecycle.current.since) continue
      dispatch(
        event.type === 'restored'
          ? { type: 'clear' }
          : { type: 'drop', keep: (ref) => ref.file !== event.file },
      )
    }
  }, [events.trayEvents, id, saved.id, dispatch])

  function snap(ref: SelectionRef) {
    const chatId = id
    if (!chatId) return
    setSnaps((current) => ({ ...current, [ref.id]: 'pending' }))
    void api
      .snap(chatId, {
        refId: ref.id,
        route,
        width: width.current,
        ref: {
          file: ref.file,
          line: ref.line,
          col: ref.col,
          component: ref.component,
          label: ref.label,
          text: ref.text,
          key: ref.key,
          occurrence: ref.occurrence,
          path: ref.path,
        },
      })
      .then((shot) => {
        if (lifecycle.current.id !== chatId) return
        setSnaps((snaps) => {
          const rest = { ...snaps }
          delete rest[ref.id]
          return rest
        })
        if (
          !itemsRef.current.some((item) => item.selection[0]?.id === ref.id)
        ) {
          if (shot.attachment && !sentRefs.current.has(ref.id))
            dropFiles([shot.attachment])
          return
        }
        itemsRef.current = trayReducer(itemsRef.current, {
          type: 'shot',
          refId: ref.id,
          shot,
        })
        dispatch({ type: 'shot', refId: ref.id, shot })
      })
      .catch(() => {
        if (lifecycle.current.id === chatId)
          setSnaps((current) => ({ ...current, [ref.id]: 'failed' }))
      })
  }
  const selection = (ref: PickedRef): SelectionRef => ({
    ...ref,
    label: ref.label.slice(0, 120),
    id: crypto.randomUUID(),
    snapshotTurn: headTurn,
  })
  // Leaving select mode or a new turn clears the notice.
  const [noticeFor, setNoticeFor] = useState({ selecting, headTurn })
  if (noticeFor.selecting !== selecting || noticeFor.headTurn !== headTurn) {
    setNoticeFor({ selecting, headTurn })
    if (!selecting || noticeFor.headTurn !== headTurn) setNotice('')
  }
  const setSelecting = select
  function onPreviewMessage(message: FromPreview) {
    if (message.type === 'sketch:route') {
      if (
        typeof message.path === 'string' &&
        message.path.startsWith('/') &&
        !message.path.startsWith('//')
      )
        setRoute(message.path)
    } else if (message.type === 'sketch:toggle') setSelecting(!selecting)
    else if (message.type === 'sketch:exit') select(false)
    else if (message.type === 'sketch:library')
      setNotice(
        tx(
          'این بخش از کتابخانهٔ پنل است',
          'This part comes from the panel library',
        ),
      )
    else if (message.type === 'sketch:selected' && selecting && loaded) {
      if (!validPick(message)) return
      setNotice('')
      const ref = selection(message.ref)
      const action: TrayAction = {
        type: 'pick',
        ref,
        add: message.add,
        replace: message.replace,
      }
      const next = trayReducer(items, action)
      if (next.length > 20 || next.some((item) => item.selection.length > 20)) {
        setNotice(
          tx(
            'بیش از ۲۰ مورد را نمی‌توان انتخاب کرد.',
            'You cannot select more than 20 items.',
          ),
        )
        return
      }
      if (message.pickId)
        lastPick.current = {
          pickId: message.pickId,
          refId: ref.id,
          at: Date.now(),
        }
      dispatch(action)
      if (next.some((item) => item.selection[0]?.id === ref.id)) snap(ref)
    } else if (message.type === 'sketch:retract') {
      const last = lastPick.current
      if (last?.pickId === message.pickId && Date.now() - last.at < 600) {
        lastPick.current = null
        dispatch({ type: 'drop', keep: (ref) => ref.id !== last.refId })
      }
    } else if (
      message.type === 'sketch:text-edit' &&
      id &&
      !running &&
      selecting &&
      loaded
    ) {
      if (!validTextEdit(message)) return
      const currentId = id
      const ref = selection(message.ref)
      void api
        .textEdit(id, {
          selection: ref,
          oldText: message.oldText,
          newText: message.newText,
        })
        .then((result) => {
          if (lifecycle.current.id !== currentId) return
          if (result.patched) {
            setNotice('')
            return
          }
          setNotice(
            result.reason === 'from_data'
              ? tx('این متن از داده می‌آید', 'This text comes from data')
              : tx(
                  'این متن در چند جای صفحه آمده است',
                  'This text appears in several places on the page',
                ),
          )
          setSaved((current) => {
            if (current.items.length >= 20) return current
            const next = trayReducer(current.items, {
              type: 'pick',
              ref,
              add: false,
            })
            return {
              ...current,
              dirty: true,
              items: trayReducer(next, {
                type: 'note',
                n: next.length,
                note: `متن را به "${message.newText}" تغییر بده`,
              }),
            }
          })
        })
        .catch(() => {
          if (lifecycle.current.id === currentId)
            setNotice(
              tx(
                'تغییر متن انجام نشد. دوباره تلاش کنید.',
                'Changing the text failed. Try again.',
              ),
            )
        })
    }
  }
  const setWidth = useCallback((value: number) => {
    width.current = Math.min(1920, Math.max(360, Math.round(value)))
  }, [])
  const focusItem: TrayHandle['focusItem'] = (n, o) =>
    setFocusReq((current) => ({
      n,
      nonce: (current?.nonce ?? 0) + 1,
      edit: !!o?.edit,
    }))
  return {
    items,
    chips: items.map((item) => {
      const state = snaps[item.selection[0]!.id]
      return {
        ...trayItemTile(item, id),
        thumbPending: state === 'pending',
        thumbFailed: state === 'failed',
        removable: true,
        onRemove: () => dispatch({ type: 'remove', n: item.n }),
        onOpen: () => focusItem(item.n, { edit: true }),
      }
    }),
    clear: (o) => {
      if (o?.keepFiles)
        for (const item of itemsRef.current)
          sentRefs.current.add(item.selection[0]!.id)
      dispatch({ type: 'clear' }, o)
    },
    discard: () => dispatch({ type: 'clear' }),
    // A cleared tray dropped its screenshot attachments; the restored items keep only the thumbnail.
    restore: (restored) =>
      setSaved((current) =>
        current.id === id
          ? {
              ...current,
              dirty: true,
              items: restored.map(({ shot, ...item }) =>
                shot
                  ? { ...item, shot: { snap: shot.snap, w: shot.w, h: shot.h } }
                  : item,
              ),
            }
          : current,
      ),
    setNote: (n, note) => dispatch({ type: 'note', n, note }),
    remove: (n) => dispatch({ type: 'remove', n }),
    setWidth,
    focusReq,
    focusItem,
    showSent: (turn, sentItems, n, outcomes) => {
      setShown({
        id,
        seq: events.lastSeq,
        sent: {
          turn,
          markers: sentItems.map((item) => ({
            n: item.n,
            refs: item.selection,
            note: item.note,
            ...(outcomes?.has(item.n) && {
              status: outcomes.get(item.n) ? 'done' : 'not_done',
            }),
          })),
        },
      })
      focusItem(n)
    },
    selecting,
    setSelecting,
    onPreviewMessage,
    markers: {
      type: 'sketch:markers',
      // Outcome badges stay until the PM starts a new tray.
      markers: items.length
        ? items.map((item) => ({
            n: item.n,
            refs: item.selection,
            note: item.note,
          }))
        : sent.markers,
    },
    notice,
    route,
    turnStart,
  }
}
