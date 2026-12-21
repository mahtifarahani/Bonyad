import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { columns, fetchRows, listSearch, rows } from '../../../test/listFixture'
import { renderList } from '../../../test/renderList'
import { tableSearch } from '../../search/tableSearch/tableSearch'

describe('DataTablePagination', () => {
  it('shows the page of the total and disables the ends', async () => {
    renderList({ search: listSearch, columns, fetch: fetchRows })
    expect(await screen.findByText('صفحهٔ ۱ از ۳')).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'صفحهٔ قبل' }).hasAttribute('disabled'),
    ).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'صفحهٔ آخر' }))
    expect(await screen.findByText('صفحهٔ ۳ از ۳')).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'صفحهٔ بعد' }).hasAttribute('disabled'),
    ).toBe(true)
  })

  it('moves a cursor list with the API cursors', async () => {
    const cursorSearch = tableSearch({ pagination: 'cursor', pageSize: 10 })
    const pageAt = (cursor: unknown) => {
      const start = cursor ? Number(cursor) : 0
      return {
        items: rows.slice(start, start + 10),
        cursors: {
          next: start + 10 < rows.length ? String(start + 10) : null,
          prev: start === 0 ? null : start - 10 === 0 ? '' : String(start - 10),
        },
      }
    }
    const { search } = renderList({
      search: cursorSearch,
      columns,
      fetch: (values) => pageAt(values.cursor),
    })
    expect(await screen.findByText('ORD-1000')).toBeTruthy()
    expect(screen.queryByText(/^صفحهٔ/)).toBeNull()
    expect(
      screen.getByRole('button', { name: 'قبلی' }).hasAttribute('disabled'),
    ).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'بعدی' }))
    await waitFor(() => expect(search()).toEqual({ cursor: '10' }))
    expect(await screen.findByText('ORD-1010')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'قبلی' }))
    await waitFor(() => expect(search()).toEqual({}))
  })
})
