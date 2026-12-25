import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTable } from '../../../test/renderTable'
import { createAppColumnHelper } from '../../tableHook'

interface Row {
  id: string
  active: boolean
}

const col = createAppColumnHelper<Row>()
const data = [
  { id: '1', active: true },
  { id: '2', active: false },
]
const texts = () => screen.getAllByRole('cell').map((cell) => cell.textContent)

describe('BooleanCell', () => {
  it('names the value «بله» / «خیر» by default', () => {
    renderTable({
      columns: col.columns([
        col.accessor('active', {
          header: 'فعال',
          cell: ({ cell }) => <cell.BooleanCell />,
        }),
      ]),
      data,
    })
    expect(texts()).toEqual(['بله', 'خیر'])
  })

  it('names it "Yes" / "No" in an LTR panel', () => {
    renderTable({
      columns: col.columns([
        col.accessor('active', {
          header: 'Active',
          cell: ({ cell }) => <cell.BooleanCell />,
        }),
      ]),
      data,
      locale: 'en-US',
    })
    expect(texts()).toEqual(['Yes', 'No'])
  })

  it('uses the given words', () => {
    renderTable({
      columns: col.columns([
        col.accessor('active', {
          header: 'Active',
          cell: ({ cell }) => <cell.BooleanCell yes="On" no="Off" />,
        }),
      ]),
      data,
      locale: 'en-US',
    })
    expect(texts()).toEqual(['On', 'Off'])
  })
})
