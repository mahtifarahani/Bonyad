import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Table } from '@/components/ui/table'

describe('Table (patched)', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is a tab stop only while it is wider than its container', () => {
    let resize = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    const { container } = render(<Table />)
    const scroller = container.querySelector('[data-slot=table-container]')!
    let scrollWidth = 600
    Object.defineProperty(scroller, 'clientWidth', { get: () => 300 })
    Object.defineProperty(scroller, 'scrollWidth', { get: () => scrollWidth })

    act(() => resize())
    expect(scroller.getAttribute('tabindex')).toBe('0')

    scrollWidth = 300
    act(() => resize())
    expect(scroller.hasAttribute('tabindex')).toBe(false)
  })
})
