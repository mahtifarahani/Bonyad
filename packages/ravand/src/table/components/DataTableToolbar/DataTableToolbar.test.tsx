import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { columns, fetchRows, listSearch } from '../../../test/listFixture'
import { renderList } from '../../../test/renderList'

describe('DataTableToolbar', () => {
  it('debounces the search box into the URL and goes back to the first page', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      url: '/list?page=2',
    })
    const box = await screen.findByRole('searchbox', { name: 'جستجو' })
    fireEvent.change(box, { target: { value: 'ORD-100' } })
    expect(search()).toEqual({ page: 2 })
    await waitFor(() => expect(search()).toEqual({ q: 'ORD-100' }))
    expect(await screen.findByText('ORD-1009')).toBeTruthy()
  })

  it('builds a Select for an enum filter, and clears every filter', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
    })
    const trigger = await screen.findByRole('combobox', { name: 'وضعیت' })
    expect(trigger.textContent).toContain('وضعیت: همه')
    fireEvent.click(trigger)
    const option = await screen.findByRole('option', { name: 'پرداخت‌شده' })
    fireEvent.pointerDown(option, { pointerType: 'mouse' })
    fireEvent.mouseDown(option)
    fireEvent.pointerUp(option, { pointerType: 'mouse' })
    fireEvent.mouseUp(option)
    fireEvent.click(option)
    await waitFor(() => expect(search()).toEqual({ status: 'paid' }))

    fireEvent.click(
      await screen.findByRole('button', { name: 'پاک کردن فیلترها' }),
    )
    await waitFor(() => expect(search()).toEqual({}))
  })

  it('hides a column from the «ستون‌ها» menu', async () => {
    renderList({ search: listSearch, columns, fetch: fetchRows })
    await screen.findByText('ORD-1044')
    fireEvent.click(screen.getByRole('button', { name: 'ستون‌ها' }))
    fireEvent.click(
      await screen.findByRole('menuitemcheckbox', { name: 'مشتری' }),
    )
    await waitFor(() =>
      expect(screen.queryByRole('columnheader', { name: 'مشتری' })).toBeNull(),
    )
  })
})
