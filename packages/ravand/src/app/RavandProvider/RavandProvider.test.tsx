import { DatePicker } from '@bonyad/ui/date-picker'
import { useDirection } from '@bonyad/ui/direction'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import {
  ConfirmButton,
  createModal,
  FormDialog,
  showConfirm,
  showModal,
} from '../../dialog'
import { Form, FormActions, useAppForm } from '../../form'
import {
  createAppColumnHelper,
  dateRange,
  selectColumn,
  tableSearch,
} from '../../table'
import { renderApp } from '../../test/renderApp'
import { renderList } from '../../test/renderList'
import { useErrors } from '../errors'
import { useRavandStrings } from '../useRavandStrings/useRavandStrings'
import { RavandProvider } from './RavandProvider'

/** Any Persian or Arabic letter or digit. */
const PERSIAN = /[\u0600-\u06FF\u06F0-\u06F9]/

/** No Persian anywhere in the page: text, aria-labels, placeholders, titles. */
const expectNoPersian = () =>
  expect(document.body.innerHTML).not.toMatch(PERSIAN)

interface Order {
  id: string
  code: string
  customer: string
  status: 'pending' | 'paid'
  total: number
  qty: number
  createdAt: string
  active: boolean
}

const orders: Order[] = Array.from({ length: 25 }, (_, i) => ({
  id: String(i + 1),
  code: `ORD-${1000 + i}`,
  customer: i % 2 ? 'Acme' : 'Globex',
  status: i % 2 ? 'paid' : 'pending',
  total: 1_250_000 - i,
  qty: 1250 + i,
  createdAt: '2026-12-01',
  active: i % 2 === 0,
}))

const ordersSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'Search' }),
    status: z
      .enum(['pending', 'paid'])
      .optional()
      .meta({ label: 'Status', options: { pending: 'Pending', paid: 'Paid' } }),
    active: z.boolean().optional().meta({ label: 'Active' }),
    createdAt: dateRange().meta({ label: 'Created' }),
  },
  sort: ['total'],
  defaultSort: '-total',
  pageSize: 10,
})

const col = createAppColumnHelper<Order>()
const columns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', {
    header: 'Code',
    cell: ({ cell }) => <cell.LtrCell />,
  }),
  col.accessor('customer', {
    header: 'Customer',
    cell: ({ cell }) => <cell.TextCell />,
  }),
  col.accessor('total', {
    header: ({ header }) => <header.DataTableColumnHeader title="Total" />,
    cell: ({ cell }) => <cell.MoneyCell unit="USD" />,
  }),
  col.accessor('qty', {
    header: 'Qty',
    cell: ({ cell }) => <cell.NumberCell />,
  }),
  col.accessor('createdAt', {
    header: 'Created',
    cell: ({ cell }) => <cell.DateCell />,
  }),
  col.accessor('active', {
    header: 'Active',
    cell: ({ cell }) => <cell.BooleanCell />,
  }),
])

const fetchOrders = (search: Record<string, unknown>) => {
  const page = Number(search.page)
  const size = Number(search.pageSize)
  return {
    items: orders.slice((page - 1) * size, page * size),
    total: orders.length,
  }
}

describe('RavandProvider locale="en-US"', () => {
  it('renders a whole list in English with Latin digits and Gregorian dates', async () => {
    renderList({
      search: ordersSearch,
      columns,
      fetch: fetchOrders,
      locale: 'en-US',
    })
    expect(await screen.findByText('ORD-1000')).toBeTruthy()

    // Cells
    expect(screen.getAllByText('1,250,000 USD')).toHaveLength(1)
    expect(screen.getByText('1,250')).toBeTruthy()
    expect(screen.getAllByText('Dec 1, 2026').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Yes').length).toBeGreaterThan(0)
    expect(screen.getAllByText('No').length).toBeGreaterThan(0)

    // Toolbar
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeTruthy()
    expect(
      screen.getByRole('combobox', { name: 'Status' }).textContent,
    ).toContain('Status')
    expect(
      screen.getByRole('combobox', { name: 'Active' }).textContent,
    ).toContain('Active')
    expect(screen.getByRole('button', { name: /Created/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Columns' })).toBeTruthy()

    // Header and pager
    expect(
      screen.getByRole('button', { name: 'Total, sorted descending' }),
    ).toBeTruthy()
    expect(screen.getByText('Page 1 of 3')).toBeTruthy()
    expect(screen.getByText('Rows per page')).toBeTruthy()
    for (const name of [
      'Go to first page',
      'Go to previous page',
      'Go to next page',
      'Go to last page',
    ])
      expect(screen.getByRole('button', { name })).toBeTruthy()

    // Selection
    expect(
      screen.getByRole('checkbox', { name: 'Select all rows on this page' }),
    ).toBeTruthy()
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0])
    expect(await screen.findByText('1 row selected')).toBeTruthy()

    expectNoPersian()
  })

  it('shows the empty and no-results states in English', async () => {
    renderList({
      search: ordersSearch,
      columns,
      fetch: () => ({ items: [], total: 0 }),
      locale: 'en-US',
      url: '/list?q=zzz',
    })
    expect(await screen.findByText('No results')).toBeTruthy()
    expect(screen.getByText('No rows match the current filters.')).toBeTruthy()
    expect(
      screen.getAllByRole('button', { name: 'Clear filters' }).length,
    ).toBeGreaterThan(0)
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    expect(await screen.findByText('Nothing here yet')).toBeTruthy()
    expectNoPersian()
  })

  it('shows a failed list in English', async () => {
    renderList({
      search: ordersSearch,
      columns,
      fetch: () => {
        throw new Error('Server is down')
      },
      locale: 'en-US',
    })
    expect(await screen.findByText("Couldn't load the list")).toBeTruthy()
    expect(screen.getByText('Server is down')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  it('names the menu, tabs and the access-denied page in English', async () => {
    renderApp('/reports', ['orders.read'], { locale: 'en-US' })
    expect(
      await screen.findByRole('heading', { name: 'Access denied' }),
    ).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Main menu' })).toBeTruthy()
  })

  it('names the tab list in English', async () => {
    renderApp('/orders/7', ['orders.read'], { locale: 'en-US' })
    expect(
      await screen.findByRole('tablist', { name: 'Page sections' }),
    ).toBeTruthy()
  })
})

describe('RavandProvider dialogs and forms in LTR', () => {
  it('labels FormDialog, the default submit button and select placeholders in English', async () => {
    function NoteForm() {
      const form = useAppForm({
        defaultValues: { kind: undefined as string | undefined },
      })
      return (
        <Form form={form}>
          <form.AppField name="kind">
            {(f) => <f.Select label="Kind" options={{ a: 'A', b: 'B' }} />}
          </form.AppField>
          <form.AppField name="kind">
            {(f) => (
              <f.NativeSelect label="Kind (native)" options={{ a: 'A' }} />
            )}
          </form.AppField>
          <FormActions>
            <form.SubmitButton />
          </FormActions>
        </Form>
      )
    }
    const NoteDialog = createModal(() => (
      <FormDialog title="New note">
        <NoteForm />
      </FormDialog>
    ))
    render(<RavandProvider locale="en-US">{null}</RavandProvider>)
    act(() => {
      void showModal(NoteDialog)
    })
    const dialog = await screen.findByRole('dialog', { name: 'New note' })
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy()
    expect(dialog.textContent).toContain('Select…')
    expectNoPersian()
  })

  it('labels ConfirmButton and showConfirm in English', async () => {
    render(
      <RavandProvider locale="en-US">
        <ConfirmButton title="Delete order?" onConfirm={() => {}}>
          Delete
        </ConfirmButton>
      </RavandProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await screen.findByRole('alertdialog', { name: 'Delete order?' })
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())

    let answer: Promise<boolean> | undefined
    act(() => {
      answer = showConfirm({ title: 'Leave?' })
    })
    await screen.findByRole('alertdialog', { name: 'Leave?' })
    expectNoPersian()
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    await expect(answer).resolves.toBe(true)
  })
})

describe('RavandProvider language and direction', () => {
  function Probe() {
    const t = useRavandStrings()
    return (
      <p data-direction={useDirection()}>
        {t.save} | {t.cancel} | {t.formatMoney(1250)} |{' '}
        {t.formatDate('2026-12-01')}
      </p>
    )
  }
  const probe = () => {
    const p = document.querySelector('p')!
    return [p.dataset.direction, p.textContent?.replace(/\s/g, ' ')]
  }

  it('is English, left to right, by default', () => {
    render(
      <RavandProvider>
        <Probe />
      </RavandProvider>,
    )
    expect(probe()).toEqual(['ltr', 'Save | Cancel | 1,250 | Dec 1, 2026'])
  })

  it('takes any language: its texts, English for the rest, Intl for the values', () => {
    render(
      <RavandProvider
        locale="de-DE"
        currency="EUR"
        strings={{ save: 'Speichern' }}
      >
        <Probe />
      </RavandProvider>,
    )
    expect(probe()).toEqual([
      'ltr',
      'Speichern | Cancel | 1.250,00 € | 1. Dez. 2026',
    ])
  })

  it('writes Arabic right to left, and any language in the direction asked for', () => {
    const { rerender } = render(
      <RavandProvider locale="ar-EG">
        <Probe />
      </RavandProvider>,
    )
    expect(probe()[0]).toBe('rtl')
    rerender(
      <RavandProvider locale="fa-IR" dir="ltr">
        <Probe />
      </RavandProvider>,
    )
    expect(probe()).toEqual([
      'ltr',
      'ذخیره | انصراف | ۱٬۲۵۰ تومان | ۱۰ آذر ۱۴۰۵',
    ])
  })

  it('hands the ui components their own texts', async () => {
    render(
      <RavandProvider locale="de-DE" uiStrings={{ 'Pick a date': 'Datum' }}>
        <DatePicker />
      </RavandProvider>,
    )
    expect(screen.getByText('Datum')).toBeTruthy()
  })
})

describe('RavandProvider strings', () => {
  function Probe() {
    const t = useRavandStrings()
    const errors = useErrors()
    return (
      <p>
        {t.clearFilters} | {t.formatNumber(1250)} | {errors.toMessage(null)}
      </p>
    )
  }

  it('is Persian for locale="fa-IR", with the Persian fallback error message', () => {
    render(
      <RavandProvider locale="fa-IR">
        <Probe />
      </RavandProvider>,
    )
    expect(
      screen.getByText(
        'پاک کردن فیلترها | ۱٬۲۵۰ | خطایی رخ داد. دوباره تلاش کنید.',
      ),
    ).toBeTruthy()
  })

  it('is English for locale="en-US", fallback error message included', () => {
    render(
      <RavandProvider locale="en-US">
        <Probe />
      </RavandProvider>,
    )
    expect(
      screen.getByText(
        'Clear filters | 1,250 | Something went wrong. Please try again.',
      ),
    ).toBeTruthy()
  })

  it('lets `strings` override single keys, and keeps the app errors adapter', () => {
    render(
      <RavandProvider
        locale="en-US"
        strings={{ clearFilters: 'Reset', formatNumber: (n) => `#${n}` }}
        errors={{ toMessage: () => 'Custom', toFieldErrors: () => null }}
      >
        <Probe />
      </RavandProvider>,
    )
    expect(screen.getByText('Reset | #1250 | Custom')).toBeTruthy()
  })
})
