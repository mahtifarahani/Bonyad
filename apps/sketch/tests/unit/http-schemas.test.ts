import { expect, test } from 'vitest'

import {
  selectionRefSchema,
  sendBodySchema,
  snapBodySchema,
  trayItemSchema,
} from '../../server/http/schemas.ts'

const selection = {
  id: 's1',
  file: 'example.tsx',
  line: 1,
  col: 1,
  component: 'Button',
  tag: 'button',
  label: 'Save',
  snapshotTurn: 1,
}

test('persisted selections keep literal-only and file-position validation', () => {
  expect(selectionRefSchema.parse({ ...selection, extra: true })).toEqual(
    selection,
  )
  expect(
    selectionRefSchema.safeParse({ ...selection, file: '', line: 0, col: 0 })
      .success,
  ).toBe(true)
  for (const ref of [
    { ...selection, line: 0 },
    { ...selection, file: '', line: 0 },
    { ...selection, path: [501] },
    { ...selection, path: [-1] },
    { ...selection, display: 'x'.repeat(21) },
  ])
    expect(selectionRefSchema.safeParse(ref).success).toBe(false)
})

test('snapshot targets remain a smaller shape without the persisted position invariant', () => {
  expect(
    snapBodySchema.parse({
      route: '/list',
      width: 800,
      ref: { ...selection, line: 0, col: 0 },
    }),
  ).toEqual({
    route: '/list',
    width: 800,
    ref: {
      file: 'example.tsx',
      line: 0,
      col: 0,
      component: 'Button',
      label: 'Save',
    },
  })
  expect(
    snapBodySchema.safeParse({
      route: '//elsewhere',
      width: 800,
      ref: selection,
    }).success,
  ).toBe(false)
})

test('tray shot ids and sends retain their current accepted payloads', () => {
  const item = {
    n: 1,
    note: '',
    selection: [selection],
    shot: { snap: '-'.repeat(36), w: 0, h: 0 },
  }
  expect(trayItemSchema.parse(item)).toEqual(item)
  expect(
    trayItemSchema.safeParse({
      ...item,
      shot: { ...item.shot, snap: 'A'.repeat(36) },
    }).success,
  ).toBe(false)
  for (const body of [
    { text: 'ok' },
    { text: '', items: [item] },
    { text: '', attachments: ['a'] },
  ])
    expect(sendBodySchema.parse(body)).toEqual(body)
  expect(
    sendBodySchema.safeParse({ text: '  ', items: [], attachments: [] })
      .success,
  ).toBe(false)
})
