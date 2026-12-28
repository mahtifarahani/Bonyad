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
    cell: ({ cell }) => <cell.NumberCell />,
  }),
])
const cellText = () => screen.getByRole('cell').textContent

describe('NumberCell', () => {
  it('formats in Persian by default, end-aligned with tabular numerals', () => {
    renderTable({ columns, data: [{ id: '1', value: 1250 }] })
    expect(cellText()).toBe('۱٬۲۵۰')
    const span = screen.getByText('۱٬۲۵۰')
    expect(span.className).toContain('text-end')
    expect(span.className).toContain('tabular-nums')
  })

  it('formats in English with Latin digits in an LTR panel', () => {
    renderTable({ columns, data: [{ id: '1', value: 1250 }], locale: 'en-US' })
    expect(cellText()).toBe('1,250')
  })

  it('shows «—» when empty', () => {
    renderTable({ columns, data: [{ id: '1', value: null }] })
    expect(cellText()).toBe('—')
  })
})
