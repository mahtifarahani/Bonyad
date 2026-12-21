import { describe, expect, it } from 'vitest'

import { INSTANT, SPRING, transitionFor } from '../../src/lib/motion'

describe('motion tokens', () => {
  it('makes keyboard changes instant', () => {
    expect(transitionFor('keyboard', SPRING.brisk)).toBe(INSTANT)
  })

  it('preserves pointer transitions', () => {
    expect(transitionFor('pointer', SPRING.brisk)).toBe(SPRING.brisk)
  })
})
