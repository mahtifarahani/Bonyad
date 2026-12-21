import { expect, test } from 'vitest'

import { changedKeys, reduce, signature } from '../../preview/live/reduce.ts'

const box = (left: number, top: number, right: number, bottom: number) => ({
  left,
  top,
  right,
  bottom,
})
interface N {
  name: string
  parent?: N
}
const node = (name: string, parent?: N): N => ({ name, parent })
const contains = (a: N, b: N) => {
  for (let n = b.parent; n; n = n.parent) if (n === a) return true
  return false
}

test('signature ignores interaction churn, notices real edits', () => {
  const base = signature('متن', 'a b', null)
  expect(signature('متن', 'b a animate-in fade-in-0', null)).toBe(base)
  expect(signature('متن دیگر', 'a b', null)).not.toBe(base)
  expect(signature('متن', 'a c', null)).not.toBe(base)
  expect(signature('متن', 'a b', 'برچسب')).not.toBe(base)
})

test('changedKeys lists new and edited keys only', () => {
  const before = new Map([
    ['a', '1'],
    ['b', '2'],
  ])
  const after = new Map([
    ['a', '1'],
    ['b', '3'],
    ['c', '4'],
  ])
  expect(changedKeys(before, after)).toEqual(['b', 'c'])
})

test('drops descendants of a kept element, offscreen and empty boxes', () => {
  const parent = node('p')
  const child = node('c', parent)
  const off = node('off')
  const empty = node('empty')
  const result = reduce(
    [
      { el: child, box: box(10, 10, 50, 50) },
      { el: parent, box: box(0, 0, 100, 100) },
      { el: off, box: box(2000, 0, 2100, 50) },
      { el: empty, box: box(5, 5, 5, 5) },
    ],
    contains,
    1000,
    800,
  )
  expect(result).toEqual({
    mode: 'rects',
    items: [{ el: parent, box: box(0, 0, 100, 100) }],
  })
  expect(reduce([], contains, 1000, 800)).toEqual({ mode: 'none' })
})

test('many rects or large coverage fall back to the glow', () => {
  const many = Array.from({ length: 25 }, (_, i) => ({
    el: node(String(i)),
    box: box(i * 10, 0, i * 10 + 5, 5),
  }))
  expect(reduce(many, contains, 1000, 800).mode).toBe('glow')
  expect(
    reduce(
      [{ el: node('big'), box: box(0, 0, 1000, 600) }],
      contains,
      1000,
      800,
    ).mode,
  ).toBe('glow')
})
