import { expect, test } from 'vitest'

import { icons, MIRRORED } from '../../src/components/Icon/Icon.tsx'

const REQUIRED = [
  'new-chat',
  'search',
  'settings',
  'panel-start',
  'panel-end',
  'send',
  'stop',
  'paperclip',
  'plus',
  'x',
  'check',
  'circle-check',
  'circle-alert',
  'triangle-alert',
  'help',
  'chevron-down',
  'chevron-end',
  'chevron-start',
  'arrow-back',
  'arrow-down',
  'more',
  'copy',
  'pencil',
  'trash',
  'archive',
  'undo',
  'reload',
  'inspect',
  'width',
  'module',
  'file-plus',
  'file-code',
  'file-json',
  'brain',
  'wrench',
  'history',
  'preview',
  'activity',
  'metrics',
  'compare',
  'real-size',
  'external',
  'select',
  'sun',
  'moon',
  'file',
  'image',
  'sheet',
  'link',
  'terminal',
  'globe',
  'command',
  'book',
  'braces',
  'eye',
  'camera',
  'info',
  'upload',
  'frame',
  'cpu',
  'gauge',
  'chat',
  'chevron-up',
]

test('every icon name the specs use exists', () => {
  expect(REQUIRED.filter((name) => !(name in icons))).toEqual([])
})
test('exactly the directional icons are mirrored', () => {
  expect([...MIRRORED].sort()).toEqual(
    [
      'chevron-end',
      'chevron-start',
      'external',
      'undo',
      'help',
      'panel-start',
      'panel-end',
    ].sort(),
  )
  for (const name of [
    'send',
    'history',
    'reload',
    'metrics',
    'arrow-back',
  ] as const)
    expect(MIRRORED.has(name)).toBe(false)
})
