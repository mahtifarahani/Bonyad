import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ConfirmButton } from '../../../dialog'
import { renderTable } from '../../../test/renderTable'
import { createAppColumnHelper } from '../../tableHook'
import { actionsColumn, RowAction } from './actionsColumn'

interface Row {
  id: string
  code: string
}

const col = createAppColumnHelper<Row>()

describe('actionsColumn and RowAction', () => {
  it('renders a non-hideable actions column with sr-only header and RowActions wrapper', () => {
    const onEdit = vi.fn<(id: string) => void>()
    const columns = col.columns([
      col.accessor('code', {
        header: 'کد',
        cell: ({ cell }) => <cell.TextCell />,
      }),
      actionsColumn<Row>((row) => (
        <RowAction label={`ویرایش ${row.code}`} onClick={() => onEdit(row.id)}>
          <span aria-hidden>✎</span>
        </RowAction>
      )),
    ])
    renderTable({ columns, data: [{ id: '1', code: 'ORD-1' }] })

    const header = screen.getByRole('columnheader', { name: 'عملیات' })
    expect(header.querySelector('.sr-only')?.textContent).toBe('عملیات')
    expect(document.querySelector('[data-slot="row-actions"]')).not.toBeNull()

    const button = screen.getByRole('button', { name: 'ویرایش ORD-1' })
    fireEvent.click(button)
    expect(onEdit).toHaveBeenCalledWith('1')
  })

  it('shows the RowAction label in a Tooltip on hover and supports render links', async () => {
    const columns = col.columns([
      col.accessor('code', {
        header: 'کد',
        cell: ({ cell }) => <cell.TextCell />,
      }),
      actionsColumn<Row>((row) => (
        <RowAction
          label={`مشاهده ${row.code}`}
          render={
            // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- RowAction sets aria-label
            <a href={`#${row.id}`} />
          }
        >
          <span aria-hidden>👁</span>
        </RowAction>
      )),
    ])
    renderTable({ columns, data: [{ id: '1', code: 'ORD-1' }] })

    const link = screen.getByRole('link', { name: 'مشاهده ORD-1' })
    expect(link.getAttribute('href')).toBe('#1')

    fireEvent.pointerEnter(link, { pointerType: 'mouse' })
    fireEvent.mouseEnter(link)
    fireEvent.mouseMove(link)

    await waitFor(() => {
      const popup = document.querySelector('[data-slot="tooltip-content"]')
      expect(popup?.textContent).toBe('مشاهده ORD-1')
    })
  })

  it('supports ConfirmButton with tooltip inside actionsColumn', async () => {
    const onRemove = vi.fn<(id: string) => void>()
    const columns = col.columns([
      col.accessor('code', {
        header: 'کد',
        cell: ({ cell }) => <cell.TextCell />,
      }),
      actionsColumn<Row>((row) => (
        <ConfirmButton
          variant="ghost"
          size="icon-sm"
          color="destructive"
          tooltip={`حذف ${row.code}`}
          title="حذف سفارش"
          confirmVariant="destructive"
          onConfirm={() => onRemove(row.id)}
        >
          <span aria-hidden>🗑</span>
        </ConfirmButton>
      )),
    ])
    renderTable({ columns, data: [{ id: '1', code: 'ORD-1' }] })

    const button = screen.getByRole('button', { name: 'حذف ORD-1' })
    fireEvent.pointerEnter(button, { pointerType: 'mouse' })
    fireEvent.mouseEnter(button)
    fireEvent.mouseMove(button)
    await waitFor(() => {
      const popup = document.querySelector('[data-slot="tooltip-content"]')
      expect(popup?.textContent).toBe('حذف ORD-1')
    })

    fireEvent.click(button)
    const confirm = await screen.findByRole('button', { name: 'تأیید' })
    fireEvent.click(confirm)
    await waitFor(() => expect(onRemove).toHaveBeenCalledWith('1'))
  })
})
