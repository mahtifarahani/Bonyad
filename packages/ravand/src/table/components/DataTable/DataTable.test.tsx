import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  columns,
  fetchRows,
  listSearch,
  type Row,
  rows,
} from '../../../test/listFixture'
import { type ListPage, renderList } from '../../../test/renderList'

const bodyRows = () =>
  within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row')

describe('DataTable', () => {
  it('renders a page of rows with the registered cells', async () => {
    renderList({ search: listSearch, columns, fetch: fetchRows })
    expect(await screen.findByText('ORD-1044')).toBeTruthy()
    expect(bodyRows()).toHaveLength(20)
    const first = bodyRows()[0]
    // Default sort -total: the biggest total first, as money with Persian digits.
    expect(within(first).getByText('۴۵۰٬۰۰۰ تومان')).toBeTruthy()
    expect(within(first).getByText('در انتظار')).toBeTruthy()
    expect(within(first).getByText('ORD-1044').getAttribute('dir')).toBe('ltr')
    expect(screen.getByRole('columnheader', { name: /مبلغ/ })).toBeTruthy()
  })

  it('shows skeleton rows while the first page loads', async () => {
    let finish: (value: ListPage<Row>) => void = () => {}
    renderList<Row>({
      search: listSearch,
      columns,
      fetch: () => new Promise<ListPage<Row>>((resolve) => (finish = resolve)),
    })
    await waitFor(() =>
      expect(
        document.querySelectorAll('[data-slot="skeleton"]').length,
      ).toBeGreaterThan(0),
    )
    finish({ items: rows.slice(0, 2), total: 2 })
    expect(await screen.findByText('ORD-1000')).toBeTruthy()
    expect(document.querySelector('[data-slot="skeleton"]')).toBeNull()
  })

  it('shows the error with a retry that refetches', async () => {
    const fetch = vi
      .fn<typeof fetchRows>()
      .mockRejectedValueOnce(new Error('سرور در دسترس نیست'))
      .mockImplementation(fetchRows)
    renderList({ search: listSearch, columns, fetch })
    expect(await screen.findByText('سرور در دسترس نیست')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'تلاش دوباره' }))
    expect(await screen.findByText('ORD-1044')).toBeTruthy()
  })

  it('tells an empty list from one emptied by filters, and clears them', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      url: '/list?q=nothing',
    })
    expect(await screen.findByText('نتیجه‌ای پیدا نشد')).toBeTruthy()
    fireEvent.click(
      screen.getAllByRole('button', { name: 'پاک کردن فیلترها' })[0],
    )
    expect(await screen.findByText('ORD-1044')).toBeTruthy()
    expect(search()).toEqual({})
  })

  it('says so when the list itself is empty', async () => {
    renderList({
      search: listSearch,
      columns,
      fetch: () => ({ items: [], total: 0 }),
    })
    expect(await screen.findByText('موردی وجود ندارد')).toBeTruthy()
  })
})
