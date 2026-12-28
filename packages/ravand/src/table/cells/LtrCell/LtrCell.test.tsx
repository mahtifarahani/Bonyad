import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTable } from '../../../test/renderTable'
import { createAppColumnHelper } from '../../tableHook'

interface Row {
  id: string
  sku: string | null
}

const col = createAppColumnHelper<Row>()

describe('LtrCell', () => {
  it('renders the value left to right with truncation and a title tooltip', () => {
    renderTable({
      columns: col.columns([
        col.accessor('sku', {
          header: 'کد',
          cell: ({ cell }) => <cell.LtrCell />,
        }),
      ]),
      data: [{ id: '1', sku: 'SKU-001' }],
    })
    const cell = screen.getByText('SKU-001')
    expect(cell.getAttribute('dir')).toBe('ltr')
    expect(cell.getAttribute('title')).toBe('SKU-001')
    expect(cell.className).toBe('inline-block max-w-full truncate align-bottom')
  })

  it('merges className and passes other span props', () => {
    renderTable({
      columns: col.columns([
        col.accessor('sku', {
          header: 'کد',
          cell: ({ cell }) => (
            <cell.LtrCell
              className="font-mono whitespace-normal"
              title="شناسهٔ کالا"
              data-testid="sku"
            />
          ),
        }),
      ]),
      data: [{ id: '1', sku: 'SKU-001' }],
    })
    const cell = screen.getByTestId('sku')
    expect(cell.textContent).toBe('SKU-001')
    expect(cell.getAttribute('dir')).toBe('ltr')
    expect(cell.getAttribute('title')).toBe('شناسهٔ کالا')
    // tailwind-variants' cn merges conflicting classes: the caller's wins.
    expect(cell.className).toBe(
      'inline-block max-w-full truncate align-bottom font-mono whitespace-normal',
    )
  })

  it("shows the panel's digits when asked", () => {
    renderTable({
      columns: col.columns([
        col.accessor('sku', {
          header: 'موبایل',
          cell: ({ cell }) => <cell.LtrCell digits />,
        }),
      ]),
      data: [{ id: '1', sku: '0912 334 8754' }],
    })
    const cell = screen.getByText('۰۹۱۲ ۳۳۴ ۸۷۵۴')
    expect(cell.getAttribute('dir')).toBe('ltr')
    expect(cell.getAttribute('title')).toBe('۰۹۱۲ ۳۳۴ ۸۷۵۴')
  })

  it('shows «—» for an empty value', () => {
    renderTable({
      columns: col.columns([
        col.accessor('sku', {
          header: 'کد',
          cell: ({ cell }) => <cell.LtrCell className="font-mono" />,
        }),
      ]),
      data: [{ id: '1', sku: null }],
    })
    expect(screen.getByRole('cell').textContent).toBe('—')
  })
})
