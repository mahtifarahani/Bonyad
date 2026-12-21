import { expect, test } from 'vitest'

import { displayRoute, versionRoute } from '../../src/chat/preview-route.ts'

test('versionRoute adds the turn and never keeps a stale one', () => {
  expect(versionRoute('/', 3)).toBe('/?version=3')
  expect(versionRoute('/list?range=week', 2)).toBe('/list?range=week&version=2')
  expect(versionRoute('/list?range=week&version=2')).toBe('/list?range=week')
  expect(versionRoute('/?version=4', 1)).toBe('/?version=1')
})

test('displayRoute hides the table state blob', () => {
  expect(
    displayRoute('/couponManagement/list?state=%7B%22sorting%22%3A%5B%5D%7D'),
  ).toBe('/couponManagement/list')
  expect(displayRoute('/list?range=week&state=%7B%7D')).toBe('/list?range=week')
})

test('displayRoute hides the version cache key', () => {
  expect(displayRoute('/couponManagement/list?version=1')).toBe(
    '/couponManagement/list',
  )
})

test('malformed encoding falls back to the undecoded readable route', () => {
  expect(
    displayRoute('/bad%ZZ?state=%7B%7D&range=week&version=2#section'),
  ).toBe('/bad%ZZ?range=week')
})

test('version routes preserve the hash while the address omits it', () => {
  expect(versionRoute('/list?version=2#section', 3)).toBe(
    '/list?version=3#section',
  )
  expect(versionRoute('/list?version=2#section')).toBe('/list#section')
  expect(displayRoute('/list?range=week#section')).toBe('/list?range=week')
})
