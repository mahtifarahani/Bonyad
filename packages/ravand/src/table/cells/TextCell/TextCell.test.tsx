import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTable } from '../../../test/renderTable'
import { createAppColumnHelper } from '../../tableHook'

interface Row {
  id: string
  note: string | null
}

const col = createAppColumnHelper<Row>()

describe('TextCell', () => {
  it('renders plain text and em-dash for empty values', () => {
    const columns = col.columns([
      col.accessor('note', {
        header: 'توضیح',
        cell: ({ cell }) => <cell.TextCell />,
      }),
    ])
    renderTable({
      columns,
      data: [
        { id: '1', note: 'سلام' },
        { id: '2', note: null },
      ],
    })
    expect(screen.getByText('سلام')).toBeTruthy()
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('renders Truncate when truncate is enabled', () => {
    const columns = col.columns([
      col.accessor('note', {
        header: 'نشانی',
        cell: ({ cell }) => <cell.TextCell truncate="max-w-40" />,
      }),
    ])
    renderTable({
      columns,
      data: [{ id: '1', note: 'تهران، خیابان ولیعصر' }],
    })
    const el = screen.getByText('تهران، خیابان ولیعصر', { selector: 'span' })
    expect(el.dataset.slot).toBe('truncate')
    expect(el.className).toContain('truncate')
    expect(el.className).toContain('max-w-40')
  })
})
