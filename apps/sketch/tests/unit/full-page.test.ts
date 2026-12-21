import { expect, test } from 'vitest'

import { tileRects } from '../../server/preview/browser.ts'

test('tiles cover a 5000px page without gaps or exceeding the image limit', () => {
  expect(tileRects(5000)).toEqual({
    rects: [
      { y: 0, height: 1400 },
      { y: 1400, height: 1400 },
      { y: 2800, height: 1400 },
      { y: 4200, height: 800 },
    ],
    dropped: 0,
  })
})

test('a short page needs only one tile', () => {
  expect(tileRects(900)).toEqual({ rects: [{ y: 0, height: 900 }], dropped: 0 })
})

test('tiles beyond the four-image budget are counted, not captured', () => {
  expect(tileRects(7000)).toEqual({
    rects: [
      { y: 0, height: 1400 },
      { y: 1400, height: 1400 },
      { y: 2800, height: 1400 },
      { y: 4200, height: 1400 },
    ],
    dropped: 1,
  })
  expect(tileRects(900, 400, 2)).toEqual({
    rects: [
      { y: 0, height: 400 },
      { y: 400, height: 400 },
    ],
    dropped: 1,
  })
})
