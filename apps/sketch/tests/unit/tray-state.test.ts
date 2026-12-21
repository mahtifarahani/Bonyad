import type { ChatEvent, SelectionRef } from '../../shared/protocol.ts'

import { expect, test } from 'vitest'

import { sentMarkers, trayReducer } from '../../src/chat/tray-state.ts'

const ref = (line = 1, file = 'a.tsx', key?: string): SelectionRef => ({
  id: `${file}-${line}-${key}`,
  file,
  line,
  col: 1,
  component: 'Button',
  tag: 'button',
  label: 'دکمه "افزودن"',
  snapshotTurn: 1,
  ...(key === undefined ? {} : { key }),
})

test('pick creates numbered items, shift adds to the last, remove renumbers', () => {
  let items = trayReducer([], { type: 'pick', ref: ref(), add: false })
  items = trayReducer(items, { type: 'pick', ref: ref(2), add: true })
  expect(items).toEqual([{ n: 1, selection: [ref(), ref(2)], note: '' }])
  items = trayReducer(items, { type: 'pick', ref: ref(3), add: false })
  items = trayReducer(items, { type: 'remove', n: 1 })
  expect(items).toEqual([{ n: 1, selection: [ref(3)], note: '' }])
})
test('replace swaps the last selection and preserves its note', () => {
  let items = trayReducer([], { type: 'pick', ref: ref(), add: false })
  items = trayReducer(items, { type: 'note', n: 1, note: 'تغییر' })
  items = trayReducer(items, { type: 'pick', ref: ref(2), add: true })
  items = trayReducer(items, {
    type: 'pick',
    ref: ref(3),
    add: false,
    replace: true,
  })
  expect(items).toEqual([{ n: 1, selection: [ref(), ref(3)], note: 'تغییر' }])
})
test('a duplicate location in one item is ignored, but distinct row keys are kept', () => {
  const items = trayReducer([], { type: 'pick', ref: ref(), add: true })
  expect(
    trayReducer(items, {
      type: 'pick',
      ref: { ...ref(), id: 'other' },
      add: true,
    }),
  ).toBe(items)
  expect(
    trayReducer(items, {
      type: 'pick',
      ref: ref(1, 'a.tsx', 'row2'),
      add: true,
    })[0].selection,
  ).toHaveLength(2)
})
test('drop keeps matching refs, drops empty items and renumbers', () => {
  let items = trayReducer([], { type: 'pick', ref: ref(), add: false })
  items = trayReducer(items, { type: 'pick', ref: ref(2, 'b.tsx'), add: false })
  items = trayReducer(items, { type: 'pick', ref: ref(3), add: true })
  expect(
    trayReducer(items, { type: 'drop', keep: (r) => r.file === 'b.tsx' }),
  ).toEqual([{ n: 1, selection: [ref(2, 'b.tsx')], note: '' }])
  expect(trayReducer(items, { type: 'clear' })).toEqual([])
})
test('two cells of one table share a location but differ by text, so both are kept', () => {
  const cell = (text: string, hint: string) => ({
    ...ref(55),
    text,
    hint,
    label: `متن "${text}"`,
  })
  const items = trayReducer([], {
    type: 'pick',
    ref: cell('تهران', 'شهر'),
    add: false,
  })
  expect(
    trayReducer(items, {
      type: 'pick',
      ref: cell('فعال', 'وضعیت'),
      add: true,
    })[0].selection,
  ).toHaveLength(2)
})

const shot = { snap: '11111111-1111-1111-1111-111111111111', w: 10, h: 10 }
test('a screenshot attaches to its item by first ref id and survives notes, adds and renumbering', () => {
  let items = trayReducer([], { type: 'pick', ref: ref(), add: false })
  items = trayReducer(items, { type: 'pick', ref: ref(2), add: false })
  items = trayReducer(items, { type: 'shot', refId: ref(2).id, shot })
  items = trayReducer(items, { type: 'note', n: 2, note: 'x' })
  items = trayReducer(items, { type: 'pick', ref: ref(3), add: true })
  items = trayReducer(items, { type: 'remove', n: 1 })
  expect(items).toEqual([
    { n: 1, selection: [ref(2), ref(3)], note: 'x', shot },
  ])
})
test('retargeting a lone ref drops the stale screenshot', () => {
  let items = trayReducer([], { type: 'pick', ref: ref(), add: false })
  items = trayReducer(items, { type: 'shot', refId: ref().id, shot })
  items = trayReducer(items, {
    type: 'pick',
    ref: ref(2),
    add: false,
    replace: true,
  })
  expect(items[0]!.shot).toBeUndefined()
})
test('dropping a matching ref removes its item and preserves the other items', () => {
  let items = trayReducer([], { type: 'pick', ref: ref(), add: false })
  items = trayReducer(items, { type: 'pick', ref: ref(2), add: false })
  expect(
    trayReducer(items, { type: 'drop', keep: (r) => r.id !== ref(2).id }),
  ).toEqual([{ n: 1, selection: [ref()], note: '' }])
})

type TrayEvent = Parameters<typeof sentMarkers>[0][number]
const sentEvent = (seq: number, event: Record<string, unknown>) =>
  ({ seq, at: seq, ...event }) as unknown as TrayEvent & ChatEvent

test('sent markers follow the last unsteered message, outcomes, restores and manual edits', () => {
  const item = {
    n: 1,
    selection: [ref(1, 'a.tsx'), ref(2, 'b.tsx')],
    note: 'x',
  }
  const events = [
    sentEvent(1, { type: 'turn_start', turn: 1 }),
    sentEvent(2, { type: 'user', turn: 1, steered: false, items: [item] }),
    sentEvent(3, { type: 'user', turn: 1, steered: true, items: [] }),
    sentEvent(4, {
      type: 'items_outcome',
      turn: 1,
      items: [{ n: 1, done: true }],
    }),
  ]
  const outcomes = new Map([[1, new Map([[1, true]])]])
  const sent = sentMarkers(events, outcomes)
  expect(sent).toEqual({
    turn: 1,
    markers: [{ n: 1, refs: item.selection, note: 'x', status: 'done' }],
  })
  const edited = sentMarkers(
    [...events, sentEvent(5, { type: 'manual_edit', turn: 1, file: 'a.tsx' })],
    outcomes,
  )
  expect(edited.markers[0]!.refs).toEqual([ref(2, 'b.tsx')])
  const onlyB = sentMarkers(
    [
      ...events,
      sentEvent(5, { type: 'manual_edit', turn: 1, file: 'b.tsx' }),
      sentEvent(6, { type: 'manual_edit', turn: 1, file: 'a.tsx' }),
    ],
    outcomes,
  )
  expect(onlyB.markers).toEqual([])
  expect(
    sentMarkers(
      [...events, sentEvent(5, { type: 'restored', turn: 0 })],
      outcomes,
    ),
  ).toEqual({
    turn: 0,
    markers: [],
  })
})

test('an opened sent message keeps later events on top and ignores earlier ones', () => {
  const opened = { turn: 2, markers: [{ n: 1, refs: [ref(1, 'a.tsx')] }] }
  const events = [
    sentEvent(1, { type: 'user', turn: 3, steered: false, items: [] }),
    sentEvent(5, { type: 'items_outcome', turn: 3, items: [] }),
    sentEvent(6, { type: 'manual_edit', turn: 3, file: 'a.tsx' }),
  ]
  expect(sentMarkers(events, new Map(), opened, 4)).toEqual({
    turn: 2,
    markers: [],
  })
})
