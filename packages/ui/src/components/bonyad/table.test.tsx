import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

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

  it('uses tighter horizontal padding at md..xl with logical outer edges', () => {
    const { container } = render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Alice</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    for (const slot of ['table-head', 'table-cell']) {
      const el = container.querySelector(`[data-slot=${slot}]`)!
      expect(el.className).toContain('px-2.5')
      expect(el.className).toContain('xl:px-3.5')
      expect(el.className).toContain('first:ps-3')
      expect(el.className).toContain('last:pe-3')
      expect(el.className).toContain('xl:first:ps-4')
      expect(el.className).toContain('xl:last:pe-4')
    }
  })
})
