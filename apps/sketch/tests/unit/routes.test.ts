import { expect, test } from 'vitest'

import {
  guessRoute,
  resolveRoute,
  routeKey,
  routeMatches,
} from '../../server/preview/routes.ts'

test('a route pattern matches concrete paths and nothing longer', () => {
  expect(routeMatches('/stock/$id', '/stock/42')).toBe(true)
  expect(routeMatches('/stock/$id', '/stock/42?tab=1')).toBe(true)
  expect(routeMatches('/stock/$id', '/stock/list/extra')).toBe(false)
  expect(routeMatches('/stock/list', '/stock/list/')).toBe(true)
  expect(routeMatches('/a.b', '/aXb')).toBe(false)
})

test('a concrete path maps to its panel route', () => {
  expect(routeKey(['/stock/list', '/stock/$id'], '/stock/9')).toBe('/stock/$id')
  expect(routeKey(['/stock/$id', '/stock/list'], '/stock/list')).toBe(
    '/stock/list',
  )
  expect(routeKey(['/stock/list'], '/other')).toBe('/other')
})

test('a parameter takes its value from a link the page renders, else a guess', () => {
  const leaves = ['/stock/list', '/stock/$id']
  expect(
    resolveRoute('/stock/$id', ['/orders/3', '/stock/7?x=1'], leaves),
  ).toBe('/stock/7')
  expect(resolveRoute('/stock/$id', ['/orders/3'], leaves)).toBeNull()
  expect(resolveRoute('/stock/$id', ['/stock/list'], leaves)).toBeNull()
  expect(resolveRoute('/stock/list', [], leaves)).toBe('/stock/list')
  expect(guessRoute('/stock/$id/info')).toBe('/stock/1/info')
})
