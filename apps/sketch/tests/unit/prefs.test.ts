import type { AnyFn } from '../mock-types.ts'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  effectiveDefaults,
  readPref,
  writeModelDefaults,
  writePref,
} from '../../src/lib/prefs'

afterEach(() => vi.unstubAllGlobals())
describe('preferences', () => {
  it('never throws on unavailable storage', () => {
    vi.stubGlobal('localStorage', {
      getItem() {
        throw Error('blocked')
      },
      setItem() {
        throw Error('blocked')
      },
    })
    expect(readPref('test')).toBeNull()
    expect(() => writeModelDefaults({ model: 'fake' })).not.toThrow()
    expect(() => writePref('test', 'x')).not.toThrow()
  })
  it('stores defaults under the app-prefixed key', () => {
    const setItem = vi.fn<AnyFn>()
    vi.stubGlobal('localStorage', { getItem: vi.fn<AnyFn>(), setItem })
    writeModelDefaults({ model: 'fake', effort: 'low' })
    expect(setItem).toHaveBeenCalledWith(
      'sketch.modelDefaults',
      '{"model":"fake","effort":"low"}',
    )
  })
  it('uses available models and supported efforts, otherwise server defaults', () => {
    const models = [
      {
        id: 'fake',
        vision: false,
        efforts: ['low', 'high'] as const as ('low' | 'high')[],
        defaultEffort: 'low' as const,
      },
      { id: 'other', vision: true, efforts: [] },
    ]
    expect(
      effectiveDefaults(models, 'fake', { model: 'missing', effort: 'max' }),
    ).toEqual({
      model: 'fake',
      effort: 'low',
    })
    expect(
      effectiveDefaults(models, 'fake', { model: 'fake', effort: 'high' }),
    ).toEqual({
      model: 'fake',
      effort: 'high',
    })
    expect(
      effectiveDefaults(models, 'fake', { model: 'other', effort: 'high' }),
    ).toEqual({
      model: 'other',
      effort: undefined,
    })
  })
})
