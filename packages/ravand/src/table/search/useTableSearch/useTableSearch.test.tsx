import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { columns, fetchRows, listSearch } from '../../../test/listFixture'
import { renderList } from '../../../test/renderList'

describe('useTableSearch', () => {
  it('reads the page and sort from the URL and writes paging back, without defaults', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      url: '/list?page=2',
    })
    expect(await screen.findByText('ORD-1024')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'صفحهٔ بعد' }))
    await waitFor(() => expect(search()).toEqual({ page: 3 }))
    fireEvent.click(screen.getByRole('button', { name: 'صفحهٔ اول' }))
    await waitFor(() => expect(search()).toEqual({}))
  })

  it('sorts from the column header and goes back to the first page', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      url: '/list?page=2',
    })
    fireEvent.click(await screen.findByRole('button', { name: /مبلغ/ }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'صعودی' }))
    await waitFor(() => expect(search()).toEqual({ sort: 'total' }))
    expect(await screen.findByText('ORD-1000')).toBeTruthy()
  })

  it('only offers sorting for the fields in the schema', async () => {
    renderList({ search: listSearch, columns, fetch: fetchRows })
    await screen.findByText('ORD-1044')
    expect(screen.queryByRole('button', { name: /^کد/ })).toBeNull()
  })
})
