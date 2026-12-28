import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  columns,
  fetchRows,
  listSearch,
  type Row,
} from '../../../test/listFixture'
import { renderList } from '../../../test/renderList'

describe('DataTableSelectionBar', () => {
  it('appears with the selected rows and hands them to the bulk action', async () => {
    const remove = vi.fn<(rows: Row[]) => void>()
    renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      bulk: (selected: Row[], clear) => (
        <button
          type="button"
          onClick={() => {
            remove(selected)
            clear()
          }}
        >
          حذف گروهی
        </button>
      ),
    })
    await screen.findByText('ORD-1044')
    expect(screen.queryByRole('region', { name: 'عملیات گروهی' })).toBeNull()
    const boxes = screen.getAllByRole('checkbox', { name: 'انتخاب ردیف' })
    fireEvent.click(boxes[0])
    fireEvent.click(boxes[1])
    const bar = await screen.findByRole('region', { name: 'عملیات گروهی' })
    expect(within(bar).getByText('۲ ردیف انتخاب شده')).toBeTruthy()
    fireEvent.click(within(bar).getByRole('button', { name: 'حذف گروهی' }))
    expect(remove.mock.calls[0][0].map((row) => row.code)).toEqual([
      'ORD-1044',
      'ORD-1043',
    ])
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'عملیات گروهی' })).toBeNull(),
    )
  })

  it('selects every row of the page from the header', async () => {
    renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      bulk: () => null,
    })
    await screen.findByText('ORD-1044')
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'انتخاب همهٔ ردیف‌های این صفحه' }),
    )
    expect(
      await screen.findByText('۲۰ ردیف انتخاب شده', { selector: 'output' }),
    ).toBeTruthy()
  })

  it('keeps the name of the clear button, which is only an icon on a phone', async () => {
    renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      bulk: () => null,
    })
    await screen.findByText('ORD-1044')
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'انتخاب ردیف' })[0])
    const bar = await screen.findByRole('region', { name: 'عملیات گروهی' })
    fireEvent.click(within(bar).getByRole('button', { name: 'لغو انتخاب' }))
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'عملیات گروهی' })).toBeNull(),
    )
  })

  it('does not clear row selection on Escape while focus is inside an overlay', async () => {
    renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      bulk: () => null,
    })
    await screen.findByText('ORD-1044')
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'انتخاب ردیف' })[0])
    expect(
      await screen.findByRole('region', { name: 'عملیات گروهی' }),
    ).toBeTruthy()

    const overlay = document.createElement('div')
    overlay.setAttribute('role', 'dialog')
    const overlayButton = document.createElement('button')
    overlayButton.textContent = 'Close'
    overlay.appendChild(overlayButton)
    document.body.appendChild(overlay)
    try {
      overlayButton.focus()
      fireEvent.keyDown(overlayButton, { key: 'Escape', code: 'Escape' })
      expect(screen.getByRole('region', { name: 'عملیات گروهی' })).toBeTruthy()
    } finally {
      overlay.remove()
    }

    document.body.focus()
    fireEvent.keyDown(document.body, { key: 'Escape', code: 'Escape' })
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'عملیات گروهی' })).toBeNull(),
    )
  })
})
