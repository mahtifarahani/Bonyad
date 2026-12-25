import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTable } from '../../../test/renderTable'
import { createAppColumnHelper } from '../../tableHook'

interface Row {
  id: string
  value: string | null
}

const col = createAppColumnHelper<Row>()
const columns = col.columns([
  col.accessor('value', {
    header: 'مقدار',
    cell: ({ cell }) => <cell.DateCell />,
  }),
])
const cellText = () => screen.getByRole('cell').textContent

describe('DateCell', () => {
  it('formats in Persian by default', () => {
    renderTable({ columns, data: [{ id: '1', value: '2026-12-01' }] })
    expect(cellText()).toBe('۱۰ آذر ۱۴۰۵')
  })

  it('formats in English with Latin digits in an LTR panel', () => {
    renderTable({
      columns,
      data: [{ id: '1', value: '2026-12-01' }],
      locale: 'en-US',
    })
    expect(cellText()).toBe('Dec 1, 2026')
  })

  it('shows «—» when empty', () => {
    renderTable({ columns, data: [{ id: '1', value: null }] })
    expect(cellText()).toBe('—')
  })

  it('adds the time with `withTime`', () => {
    renderTable({
      columns: col.columns([
        col.accessor('value', {
          header: 'Created',
          cell: ({ cell }) => <cell.DateCell withTime />,
        }),
      ]),
      data: [{ id: '1', value: '2026-12-01T14:30:00' }],
      locale: 'en-US',
    })
    // ICU may put a narrow no-break space before "PM".
    expect(cellText()?.replace(/\s/g, ' ')).toBe('12/1/26, 2:30 PM')
  })
})
