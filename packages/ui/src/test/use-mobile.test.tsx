import { renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'

import { useIsMobile } from '@/hooks/use-mobile'

afterEach(() => vi.unstubAllGlobals())

// A drawer picked one render late mounts already open, and UI SDK doesn't slide that one in.
it('is right from the first render', () => {
  vi.stubGlobal('innerWidth', 390)
  const renders: boolean[] = []
  renderHook(() => renders.push(useIsMobile()))
  expect(new Set(renders)).toEqual(new Set([true]))
})

it('says desktop on the server, whatever the width', () => {
  vi.stubGlobal('innerWidth', 390)
  const Width = () => (useIsMobile() ? 'phone' : 'desktop')
  expect(renderToString(<Width />)).toBe('desktop')
})
