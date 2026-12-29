import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTable } from '../../../test/renderTable'
import { createAppColumnHelper } from '../../tableHook'

interface Row {
  id: string
  value: number | null
}

const col = createAppColumnHelper<Row>()
const columns = col.columns([
  col.accessor('value', {
    header: 'مقدار',
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
])
const cellText = () => screen.getByRole('cell').textContent

describe('MoneyCell', () => {
  it('formats in Persian, in toman, inline with tabular numerals', () => {
    renderTable({ columns, data: [{ id: '1', value: 1250000 }] })
    expect(cellText()).toBe('۱٬۲۵۰٬۰۰۰ تومان')
    const span = screen.getByText('۱٬۲۵۰٬۰۰۰ تومان')
    expect(span.className).toContain('whitespace-nowrap')
    expect(span.className).toContain('tabular-nums')
    expect(span.className).not.toContain('block')
    expect(span.className).not.toContain('text-end')
  })

  it('formats in English, with no unit of its own', () => {
    renderTable({
      columns,
      data: [{ id: '1', value: 1250000 }],
      locale: 'en-US',
    })
    expect(cellText()).toBe('1,250,000')
  })

  it('shows «—» when empty', () => {
    renderTable({ columns, data: [{ id: '1', value: null }] })
    expect(cellText()).toBe('—')
  })

  it('shows «—» for non-finite values (NaN, Infinity, non-numeric)', () => {
    renderTable({
      columns,
      data: [
        { id: '1', value: Number.NaN },
        { id: '2', value: Number.POSITIVE_INFINITY },
        { id: '3', value: Number.NEGATIVE_INFINITY },
        { id: '4', value: 'abc' as unknown as number },
      ],
      locale: 'en-US',
    })
    expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual([
      '—',
      '—',
      '—',
      '—',
    ])
  })

  it('writes the given unit', () => {
    renderTable({
      columns: col.columns([
        col.accessor('value', {
          header: 'Total',
          cell: ({ cell }) => <cell.MoneyCell unit="USD" />,
        }),
      ]),
      data: [{ id: '1', value: 1250 }],
      locale: 'en-US',
    })
    expect(cellText()).toBe('1,250 USD')
  })

  it("writes a row's own currency", () => {
    renderTable({
      columns: col.columns([
        col.accessor('value', {
          header: 'Total',
          cell: ({ cell }) => <cell.MoneyCell currency="USD" />,
        }),
      ]),
      data: [{ id: '1', value: 1450 }],
      locale: 'en-US',
    })
    expect(cellText()).toBe('$1,450.00')
  })
})
