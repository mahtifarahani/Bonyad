import type { SelectionRef, TrayItem } from '../../shared/protocol.ts'
import type { ToPreview } from '../../shared/selector-protocol.ts'
import type { TrayEvent } from './chat-state'

export type Sent = {
  turn: number
  markers: Extract<ToPreview, { type: 'sketch:markers' }>['markers']
}

export type TrayAction =
  | { type: 'pick'; ref: SelectionRef; add: boolean; replace?: boolean }
  | { type: 'note'; n: number; note: string }
  | { type: 'remove'; n: number }
  | { type: 'shot'; refId: string; shot: TrayItem['shot'] }
  | { type: 'drop'; keep(ref: SelectionRef): boolean }
  | { type: 'clear' }

// Every header and cell of a table shares the <Table> location; its text tells them apart.
const sameLocation = (a: SelectionRef, b: SelectionRef) =>
  a.file === b.file &&
  a.line === b.line &&
  a.col === b.col &&
  a.key === b.key &&
  a.occurrence === b.occurrence &&
  a.text === b.text &&
  a.hint === b.hint
const renumber = (items: TrayItem[]) =>
  items.map((item, i) => ({ ...item, n: i + 1 }))

export function trayReducer(items: TrayItem[], action: TrayAction): TrayItem[] {
  switch (action.type) {
    case 'clear':
      return []
    case 'note':
      return items.map((item) =>
        item.n === action.n ? { ...item, note: action.note } : item,
      )
    case 'shot':
      return items.map((item) =>
        item.selection[0]?.id === action.refId
          ? { ...item, shot: action.shot }
          : item,
      )
    case 'remove':
      return renumber(items.filter((item) => item.n !== action.n))
    case 'drop':
      return renumber(
        items
          .map((item) => ({
            ...item,
            selection: item.selection.filter(action.keep),
          }))
          .filter((item) => item.selection.length),
      )
    case 'pick': {
      const last = items.at(-1)
      if (!last || (!action.add && !action.replace))
        return [
          ...items,
          { n: items.length + 1, selection: [action.ref], note: '' },
        ]
      const selection = action.replace
        ? last.selection.slice(0, -1)
        : last.selection
      if (selection.some((ref) => sameLocation(ref, action.ref))) return items
      // A retargeted lone ref was screenshotted for the old element; the caller snaps the new one.
      const { shot, ...rest } = last
      return [
        ...items.slice(0, -1),
        {
          ...rest,
          ...(selection.length && shot && { shot }),
          selection: [...selection, action.ref],
        },
      ]
    }
  }
}

// The markers of the last sent message, replayed from the reducer's events on top of `base`
// (what the PM chose to show, which only events newer than `after` may change).
export function sentMarkers(
  events: TrayEvent[],
  outcomes: Map<number, Map<number, boolean>>,
  base: Sent = { turn: 0, markers: [] },
  after = 0,
): Sent {
  let sent = base
  for (const event of events) {
    if (event.seq <= after) continue
    if (event.type === 'user' && !event.steered) {
      sent = {
        turn: event.turn,
        markers: (event.items ?? []).map((item) => ({
          n: item.n,
          refs: item.selection,
          note: item.note,
        })),
      }
    } else if (event.type === 'items_outcome' && sent.turn === event.turn) {
      const done = outcomes.get(event.turn)
      sent = {
        ...sent,
        markers: sent.markers.map((marker) => ({
          ...marker,
          status: done?.has(marker.n)
            ? done.get(marker.n)
              ? 'done'
              : 'not_done'
            : undefined,
        })),
      }
    } else if (event.type === 'restored') {
      sent = { turn: 0, markers: [] }
    } else if (event.type === 'manual_edit') {
      sent = {
        ...sent,
        markers: sent.markers
          .map((marker) => ({
            ...marker,
            refs: marker.refs.filter((ref) => ref.file !== event.file),
          }))
          .filter((marker) => marker.refs.length),
      }
    }
  }
  return sent
}
