import type { TrayItem } from '../../shared/protocol'

import { expect, test } from 'vitest'

import { displayLabel, fileKind, trayItemTile } from '../../src/chat/tile-kinds'

const item: TrayItem = {
  n: 2,
  note: 'Increase the value',
  selection: [
    {
      id: 'ref-1',
      file: 'example.tsx',
      line: 4,
      col: 2,
      component: 'Table',
      tag: 'td',
      label: 'cell "25"',
      display: 'سلول',
      hint: 'مبلغ',
      text: '25',
      snapshotTurn: 1,
    },
  ],
  shot: { snap: 'selection 2.png', w: 40, h: 20, attachment: 'shot-file' },
}

test('draft and sent selections share their displayed value, label, note and screenshot', () => {
  expect(trayItemTile(item, 'chat/1')).toEqual({
    key: 'ref-1',
    kind: 'item',
    n: 2,
    label: 'سلول «25» در ستون «مبلغ»',
    text: '25',
    note: 'Increase the value',
    thumb: '/api/sessions/chat%2F1/snaps/selection%202.png',
  })
  expect(trayItemTile(item, null).thumb).toBeUndefined()
  expect(
    trayItemTile({ ...item, shot: undefined }, 'chat/1').thumb,
  ).toBeUndefined()
  expect(item.shot?.attachment).toBe('shot-file')
})

test('selection labels retain their display override and optional column hint', () => {
  expect(displayLabel({ label: 'table', display: 'جدول' })).toBe('جدول')
  expect(displayLabel({ label: 'button "افزودن"' })).toBe('button «افزودن»')
  expect(displayLabel({ label: 'cell 25', display: 'سلول' })).toBe('سلول 25')
})

test.each([
  ['spec.YAML', 'swagger'],
  ['spec.json', 'swagger'],
  ['rows.xlsx', 'table'],
  ['rows.CSV', 'table'],
  ['brief.PDF', 'pdf'],
  ['screen.JPEG', 'image'],
  ['screen.webp', 'image'],
  ['brief.md', 'text'],
  ['archive.zip', 'text'],
])('classifies %s for attachment tiles as %s', (name, kind) => {
  expect(fileKind(name)).toBe(kind)
})
