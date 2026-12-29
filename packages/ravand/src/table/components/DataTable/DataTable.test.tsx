import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../../app'
import {
  createAppColumnHelper,
  selectColumn,
  tableSearch,
  useAppTable,
} from '../../index'
import {
  columns,
  fetchRows,
  listSearch,
  type Row,
  rows,
  STATUS_LABELS,
} from '../../../test/listFixture'
import { type ListPage, renderList } from '../../../test/renderList'

const bodyRows = () =>
  within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row')

const initialWidth = window.innerWidth

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
}

afterEach(() => {
  setViewportWidth(initialWidth)
})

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

  it.each([
    [10, 10],
    [100, 20],
  ])(
    'draws a skeleton row per row of a %i-row page, up to a screenful',
    async (pageSize, expected) => {
      renderList<Row>({
        search: listSearch,
        columns,
        fetch: () => new Promise<ListPage<Row>>(() => {}),
        url: `/list?pageSize=${pageSize}`,
      })
      await waitFor(() =>
        expect(document.querySelectorAll('tbody tr')).toHaveLength(expected),
      )
    },
  )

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
    expect(
      (await screen.findByText('نتیجه‌ای پیدا نشد')).classList.contains(
        'text-sm',
      ),
    ).toBe(true)
    fireEvent.click(
      screen.getAllByRole('button', { name: 'پاک کردن فیلترها' })[0],
    )
    expect(await screen.findByText('ORD-1044')).toBeTruthy()
    expect(search()).toEqual({})
  })

  it('goes to the last page that exists when the page is past the end', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      url: '/list?page=9',
    })
    expect(await screen.findByText('صفحهٔ ۳ از ۳')).toBeTruthy()
    expect(search()).toEqual({ page: 3 })
    expect(bodyRows().length).toBeGreaterThan(0)
  })

  it('says so when the list itself is empty', async () => {
    renderList({
      search: listSearch,
      columns,
      fetch: () => ({ items: [], total: 0 }),
    })
    expect(
      (await screen.findByText('موردی وجود ندارد')).classList.contains(
        'text-sm',
      ),
    ).toBe(true)
  })

  describe('card mode (mobile & explicit layout)', () => {
    it('switches to cards automatically on mobile viewports with zero config', async () => {
      setViewportWidth(375)
      renderList({ search: listSearch, columns, fetch: fetchRows })
      expect(await screen.findByText('ORD-1044')).toBeTruthy()

      const wrapper = document.querySelector('[data-slot="data-table"]')
      expect(wrapper?.getAttribute('data-layout')).toBe('cards')
      expect(screen.queryByRole('table')).toBeNull()

      const cards = screen.getAllByRole('listitem')
      expect(cards).toHaveLength(20)
      const firstCard = cards[0]
      expect(within(firstCard).getByText('ORD-1044')).toBeTruthy()
      expect(within(firstCard).getByText('۴۵۰٬۰۰۰ تومان')).toBeTruthy()
      // Unannotated columns render as labeled dt/dd pairs in card mode.
      expect(within(firstCard).getByText('مشتری')).toBeTruthy()
      expect(within(firstCard).getByText('تاریخ')).toBeTruthy()
    })

    it('respects meta.card roles (title, subtitle, badge, hidden)', async () => {
      const col = createAppColumnHelper<Row>()
      const annotated = col.columns([
        selectColumn<Row>(),
        col.accessor('code', {
          header: 'کد',
          cell: ({ cell }) => <cell.LtrCell />,
          meta: { card: 'title' },
        }),
        col.accessor('customer', {
          header: 'مشتری',
          cell: ({ cell }) => <cell.TextCell />,
          meta: { card: 'subtitle' },
        }),
        col.accessor('status', {
          header: 'وضعیت',
          cell: ({ cell }) => (
            <cell.StatusCell
              labels={STATUS_LABELS}
              colors={{ pending: 'warning' }}
            />
          ),
          meta: { card: 'badge' },
        }),
        col.accessor('total', {
          header: 'مبلغ',
          cell: ({ cell }) => <cell.MoneyCell />,
        }),
        col.accessor('createdAt', {
          header: 'تاریخ',
          cell: ({ cell }) => <cell.DateCell />,
          meta: { card: 'hidden' },
        }),
      ])

      renderList({
        search: listSearch,
        columns: annotated,
        fetch: fetchRows,
        layout: 'cards',
      })
      expect(await screen.findByText('ORD-1044')).toBeTruthy()
      const firstCard = screen.getAllByRole('listitem')[0]
      expect(within(firstCard).getByText('ORD-1044')).toBeTruthy()
      const badge = within(firstCard).getByText('در انتظار')
      expect(badge.className).toContain('tone-warning')
      expect(badge.dataset.variant).toBe('secondary')
      expect(within(firstCard).getByText('مبلغ')).toBeTruthy()
      // Subtitle, badge and hidden columns are not duplicated as dt labels.
      expect(within(firstCard).queryByText('مشتری')).toBeNull()
      expect(within(firstCard).queryByText('وضعیت')).toBeNull()
      expect(within(firstCard).queryByText('تاریخ')).toBeNull()
    })

    it('supports select-all and sort selector in card mode', async () => {
      setViewportWidth(375)
      const { search } = renderList({
        search: listSearch,
        columns,
        fetch: fetchRows,
      })
      expect(await screen.findByText('ORD-1044')).toBeTruthy()

      const selectAll = screen.getByRole('checkbox', {
        name: 'انتخاب همهٔ ردیف‌های این صفحه',
      })
      fireEvent.click(selectAll)
      await waitFor(() =>
        expect(
          screen.getAllByRole('listitem')[0].getAttribute('data-state'),
        ).toBe('selected'),
      )

      const sortTrigger = screen.getByRole('combobox', { name: 'مرتب‌سازی' })
      fireEvent.click(sortTrigger)
      const ascOption = await screen.findByRole('option', {
        name: /صعودی/,
      })
      fireEvent.pointerDown(ascOption, { pointerType: 'mouse' })
      fireEvent.mouseDown(ascOption)
      fireEvent.pointerUp(ascOption, { pointerType: 'mouse' })
      fireEvent.mouseUp(ascOption)
      fireEvent.click(ascOption)
      await waitFor(() => expect(search()).toEqual({ sort: 'total' }))
      expect(await screen.findByText('ORD-1000')).toBeTruthy()
    })

    it('supports custom renderCard and explicit layout="table" on mobile', async () => {
      setViewportWidth(375)
      const { unmount } = renderList({
        search: listSearch,
        columns,
        fetch: () => ({ items: rows.slice(0, 2), total: 2 }),
        renderCard: (row) => (
          <div className="p-4">کارت سفارشی {(row.original as Row).code}</div>
        ),
      })
      expect(await screen.findByText('کارت سفارشی ORD-1000')).toBeTruthy()
      unmount()

      renderList({
        search: listSearch,
        columns,
        fetch: () => ({ items: rows.slice(0, 2), total: 2 }),
        layout: 'table',
      })
      expect(await screen.findByRole('table')).toBeTruthy()
    })

    it('places badges on the title row, actions in the card footer, and resets nowrap/end-aligned field values on cards', async () => {
      const col = createAppColumnHelper<Row>()
      const withActions = col.columns([
        selectColumn<Row>(),
        col.accessor('code', {
          header: 'کد',
          cell: ({ cell }) => <cell.LtrCell />,
          meta: { card: 'title' },
        }),
        col.accessor('status', {
          header: 'وضعیت',
          cell: ({ cell }) => <cell.StatusCell labels={STATUS_LABELS} />,
          meta: { card: 'badge' },
        }),
        col.accessor('total', {
          header: 'مبلغ',
          cell: ({ cell }) => <cell.MoneyCell />,
        }),
        col.display({
          id: 'actions',
          cell: () => <button type="button">حذف</button>,
        }),
      ])

      renderList({
        search: listSearch,
        columns: withActions,
        fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
        layout: 'cards',
      })
      expect(await screen.findByText('ORD-1000')).toBeTruthy()
      const card = screen.getAllByRole('listitem')[0]
      const header = card.querySelector('[data-slot="data-table-card-header"]')
      const badges = card.querySelector('[data-slot="data-table-card-badges"]')
      const actions = card.querySelector(
        '[data-slot="data-table-card-actions"]',
      )
      expect(header?.contains(badges)).toBe(true)
      expect(badges?.className).toContain('shrink-0')
      expect(badges?.className).toContain('ms-auto')
      expect(actions).toBeTruthy()
      expect(header?.contains(actions)).toBe(false)
      expect(actions?.className).toContain('border-t')
      const moneyDd = card.querySelector('dd')
      expect(moneyDd?.className).toContain(
        '[&_.whitespace-nowrap]:whitespace-normal',
      )
      expect(moneyDd?.className).toContain('[&_.text-end]:text-start')
    })

    it('spans a cardFullWidth field over both columns, unless it is the only field', async () => {
      const col = createAppColumnHelper<Row>()
      const code = col.accessor('code', {
        header: 'کد',
        meta: { card: 'title' },
      })
      const customer = col.accessor('customer', { header: 'مشتری' })
      const total = col.accessor('total', {
        header: 'مبلغ',
        meta: { cardFullWidth: true },
      })
      const fetch = () => ({ items: rows.slice(0, 1), total: 1 })
      const field = (label: string) =>
        within(screen.getByRole('listitem')).getByText(label).parentElement!

      const { unmount } = renderList<Row>({
        search: listSearch,
        columns: col.columns([code, customer, total]),
        fetch,
        layout: 'cards',
      })
      await screen.findByText('ORD-1000')
      expect(field('مبلغ').className).toContain('col-span-2')
      expect(field('مشتری').className).not.toContain('col-span-2')
      unmount()

      renderList<Row>({
        search: listSearch,
        columns: col.columns([code, total]),
        fetch,
        layout: 'cards',
      })
      await screen.findByText('ORD-1000')
      expect(field('مبلغ').className).not.toContain('col-span-2')
    })

    it('lets a truncated title wrap to two lines and keeps its link tap area outside the clamp', async () => {
      const col = createAppColumnHelper<Row>()
      renderList<Row>({
        search: listSearch,
        columns: col.columns([
          col.accessor('code', {
            header: 'کد',
            cell: ({ cell }) => (
              <a href="/x" aria-label="ORD-1000">
                <cell.TextCell truncate />
              </a>
            ),
            meta: { card: 'title' },
          }),
        ]),
        fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
        layout: 'cards',
      })
      const title = (await screen.findByRole('link', { name: 'ORD-1000' }))
        .parentElement!
      expect(title.className).toContain('line-clamp-2')
      expect(title.className).toMatch(/\[&_\.truncate\S*\]:whitespace-normal/)
      expect(title.className).toMatch(/:is\(a,button\)~\*\)\]:static/)
      expect(title.parentElement!.className).toBe('relative')
    })

    it('shows skeleton cards while loading on mobile', async () => {
      setViewportWidth(375)
      let finish: (value: ListPage<Row>) => void = () => {}
      renderList<Row>({
        search: listSearch,
        columns,
        fetch: () =>
          new Promise<ListPage<Row>>((resolve) => (finish = resolve)),
      })
      await waitFor(() =>
        expect(
          document.querySelectorAll('[data-slot="skeleton"]').length,
        ).toBeGreaterThan(0),
      )
      expect(screen.queryByRole('table')).toBeNull()
      finish({ items: rows.slice(0, 2), total: 2 })
      expect(await screen.findByText('ORD-1000')).toBeTruthy()
    })
  })
})

describe('DataTable keyboard', () => {
  const opened = vi.fn<(code: string) => void>()
  const col = createAppColumnHelper<Row>()
  const linked = col.columns([
    selectColumn<Row>(),
    col.accessor('code', {
      header: 'کد',
      cell: ({ row }) => (
        <a
          href={`#${row.original.code}`}
          onClick={(event) => {
            event.preventDefault()
            opened(row.original.code)
          }}
        >
          {row.original.code}
        </a>
      ),
    }),
  ])
  const press = (key: string, code = `Key${key.toUpperCase()}`) =>
    fireEvent.keyDown(document.activeElement ?? document.body, { key, code })

  it('moves through rows with J / K, selects with X, opens with Enter', async () => {
    renderList<Row>({
      search: listSearch,
      columns: linked,
      fetch: fetchRows,
      layout: 'table',
      bulk: () => null,
    })
    await screen.findByText('ORD-1044')
    press('j')
    expect(document.activeElement).toBe(bodyRows()[0])
    press('j')
    press('j')
    press('k')
    expect(document.activeElement).toBe(bodyRows()[1])

    press('x')
    await waitFor(() =>
      expect(bodyRows()[1]?.getAttribute('data-state')).toBe('selected'),
    )
    expect(screen.getAllByText('۱ ردیف انتخاب شده').length).toBeGreaterThan(0)

    press('Enter', 'Enter')
    expect(opened).toHaveBeenCalledWith('ORD-1043')

    // Escape clears the selection.
    press('Escape', 'Escape')
    await waitFor(() =>
      expect(screen.queryAllByText('۱ ردیف انتخاب شده')).toHaveLength(0),
    )
  })

  it('leaves J to a text field', async () => {
    renderList<Row>({
      search: listSearch,
      columns: linked,
      fetch: fetchRows,
      layout: 'table',
    })
    await screen.findByText('ORD-1044')
    const box = screen.getByRole('searchbox')
    press('/', 'Slash')
    expect(document.activeElement).toBe(box)
    press('j')
    expect(document.activeElement).toBe(box)
  })
})

describe('DataTable string sortable headers', () => {
  const col = createAppColumnHelper<Row>()
  const stringHeaderColumns = col.columns([
    selectColumn<Row>(),
    col.accessor('code', {
      header: 'کد سفارش',
      cell: ({ cell }) => <cell.LtrCell />,
    }),
    col.accessor('total', {
      header: 'مبلغ کل',
      cell: ({ cell }) => <cell.MoneyCell />,
    }),
    col.display({
      id: 'actions',
      header: () => <span className="sr-only">عملیات</span>,
      enableHiding: false,
      cell: () => <button type="button">حذف</button>,
    }),
  ])

  it('auto-renders DataTableColumnHeader and aria-sort for string headers in tableSearch.sort', async () => {
    const { search } = renderList<Row>({
      search: listSearch,
      columns: stringHeaderColumns,
      fetch: fetchRows,
      layout: 'table',
    })
    await screen.findByText('ORD-1044')

    // `code` is not in listSearch's `sort`: plain text, no sort button, no aria-sort.
    const codeHeader = screen.getByRole('columnheader', { name: 'کد سفارش' })
    expect(codeHeader.getAttribute('aria-sort')).toBeNull()
    expect(screen.queryByRole('button', { name: /کد سفارش/ })).toBeNull()

    // `total` is in listSearch's `sort` (defaultSort: '-total'): renders sort menu and aria-sort="descending".
    const totalButton = screen.getByRole('button', { name: /مبلغ کل/ })
    expect(totalButton.closest('th')?.getAttribute('aria-sort')).toBe(
      'descending',
    )

    fireEvent.click(totalButton)
    fireEvent.click(await screen.findByRole('menuitem', { name: 'صعودی' }))
    await waitFor(() => expect(search()).toEqual({ sort: 'total' }))
    expect(
      screen
        .getByRole('button', { name: /مبلغ کل/ })
        .closest('th')
        ?.getAttribute('aria-sort'),
    ).toBe('ascending')
  })

  it('uses plain string headers in cards, card sort menu and Columns menu without meta.label', async () => {
    renderList<Row>({
      search: listSearch,
      columns: stringHeaderColumns,
      fetch: () => ({ items: rows.slice(0, 2), total: 2 }),
      layout: 'cards',
    })
    await screen.findByText('ORD-1000')
    // Card detail label shows Persian title, never raw `total`.
    expect(screen.getAllByText('مبلغ کل').length).toBeGreaterThan(0)
    expect(screen.queryByText('total')).toBeNull()

    // Card sort menu shows Persian title.
    const sortTrigger = screen.getByRole('combobox', { name: 'مرتب‌سازی' })
    expect(sortTrigger.textContent).toContain('مبلغ کل')
    expect(sortTrigger.textContent).not.toContain('total')

    // Columns menu shows Persian titles.
    fireEvent.click(screen.getByRole('button', { name: 'ستون‌ها' }))
    expect(
      await screen.findByRole('menuitemcheckbox', { name: 'مبلغ کل' }),
    ).toBeTruthy()
    expect(screen.queryByRole('menuitemcheckbox', { name: 'total' })).toBeNull()
  })

  it('leaves a sort key without a column out of the card sort menu', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    renderList<Row>({
      search: tableSearch({
        sort: ['total', 'updated_at'],
        defaultSort: '-updated_at',
      }),
      columns: stringHeaderColumns,
      fetch: () => ({ items: rows.slice(0, 2), total: 2 }),
      layout: 'cards',
    })
    await screen.findByText('ORD-1000')
    const trigger = screen.getByRole('combobox', { name: 'مرتب‌سازی' })
    expect(trigger.textContent).not.toContain('updated_at')
    fireEvent.click(trigger)
    const options = await screen.findAllByRole('option')
    expect(options).toHaveLength(2)
    expect(options[0].textContent).toContain('مبلغ کل')
    const logged = [...warn.mock.calls, ...error.mock.calls].flat().join(' ')
    expect(logged).not.toContain('updated_at')
    warn.mockRestore()
    error.mockRestore()
  })

  it('gives card titles room to wrap wide labelled actions onto their own row in LTR and RTL', async () => {
    const labelledColumns = col.columns([
      col.accessor('code', {
        header: 'Code',
        cell: ({ cell }) => <cell.LtrCell />,
        meta: { card: 'title' },
      }),
      col.accessor('status', {
        header: 'Status',
        cell: ({ cell }) => <cell.TextCell />,
        meta: { card: 'badge' },
      }),
      col.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableHiding: false,
        cell: () => (
          <>
            <button type="button">Inspect</button>
            <button type="button">Refund</button>
          </>
        ),
      }),
    ])
    for (const locale of ['en-US', 'fa-IR']) {
      const view = renderList<Row>({
        search: listSearch,
        columns: labelledColumns,
        fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
        layout: 'cards',
        locale,
      })
      await screen.findByText('ORD-1000')
      const header = document.querySelector(
        '[data-slot="data-table-card-header"]',
      )
      const actions = document.querySelector(
        '[data-slot="data-table-card-actions"]',
      )
      const badges = document.querySelector(
        '[data-slot="data-table-card-badges"]',
      )
      expect(header?.className).toContain('flex-wrap')
      expect(header?.contains(badges)).toBe(true)
      expect(actions?.className).toContain('flex-wrap')
      expect(actions?.className).toContain('justify-end')
      expect(screen.getByRole('button', { name: 'Inspect' })).toBeTruthy()
      expect(screen.getByRole('button', { name: 'Refund' })).toBeTruthy()
      view.unmount()
    }
  })

  it('sets data-end-overflow only while content overflows past the inline-end edge', async () => {
    renderList<Row>({
      search: listSearch,
      columns: stringHeaderColumns,
      fetch: () => ({ items: rows.slice(0, 2), total: 2 }),
      layout: 'table',
    })
    await screen.findByText('ORD-1000')
    const dataTable = document.querySelector(
      '[data-slot="data-table"]',
    ) as HTMLElement
    const scroller = dataTable.querySelector(
      '[data-slot="table-container"]',
    ) as HTMLElement

    // No horizontal overflow initially (scrollWidth === clientWidth === 0 in jsdom).
    expect(dataTable.hasAttribute('data-end-overflow')).toBe(false)

    // Simulate horizontal overflow with content past the inline-end edge.
    Object.defineProperty(scroller, 'scrollWidth', {
      configurable: true,
      value: 800,
    })
    Object.defineProperty(scroller, 'clientWidth', {
      configurable: true,
      value: 500,
    })
    Object.defineProperty(scroller, 'scrollLeft', {
      configurable: true,
      writable: true,
      value: 0,
    })
    fireEvent.scroll(scroller)
    expect(dataTable.hasAttribute('data-end-overflow')).toBe(true)

    // Scrolled all the way to the inline-end edge (LTR: +300, RTL: -300): no more overflow.
    scroller.scrollLeft = 300
    fireEvent.scroll(scroller)
    expect(dataTable.hasAttribute('data-end-overflow')).toBe(false)

    scroller.scrollLeft = -100
    fireEvent.scroll(scroller)
    expect(dataTable.hasAttribute('data-end-overflow')).toBe(true)

    scroller.scrollLeft = -300
    fireEvent.scroll(scroller)
    expect(dataTable.hasAttribute('data-end-overflow')).toBe(false)
  })

  it('styles the Columns drawer header consistently with the Sort by header on phones', async () => {
    setViewportWidth(375)
    renderList<Row>({
      search: listSearch,
      columns: stringHeaderColumns,
      fetch: () => ({ items: rows.slice(0, 2), total: 2 }),
      layout: 'cards',
    })
    await screen.findByText('ORD-1000')
    fireEvent.click(screen.getByRole('button', { name: 'ستون‌ها' }))
    const label = await screen.findByText('نمایش ستون‌ها')
    expect(label.className).toContain('max-md:text-center')
    expect(label.className).toContain('max-md:text-sm')
    expect(label.className).toContain('max-md:font-medium')
    expect(label.className).toContain('max-md:text-foreground')
    expect(label.className).toContain('max-md:border-b')
  })

  it('shows a phone-only sort drawer header and active checkmark in both locales', async () => {
    setViewportWidth(375)
    for (const [locale, label] of [
      ['fa-IR', 'مرتب‌سازی'],
      ['en-US', 'Sort by'],
    ] as const) {
      const view = renderList({
        search: listSearch,
        columns,
        fetch: fetchRows,
        locale,
      })
      expect(await screen.findByText('ORD-1044')).toBeTruthy()

      const sortTrigger = screen.getByRole('combobox', { name: label })
      fireEvent.click(sortTrigger)

      const options = await screen.findAllByRole('option')
      const header = document.querySelector('[data-slot="select-group-label"]')
      expect(header?.textContent).toBe(label)
      expect(header?.className).toContain('md:hidden')

      const active = options.find(
        (option) => option.getAttribute('aria-selected') === 'true',
      )
      expect(active).toBeTruthy()
      expect(active?.className).toContain('aria-selected:font-medium')
      expect(
        active?.querySelector('[data-slot="select-item-indicator"] svg'),
      ).toBeTruthy()

      view.unmount()
    }
  })

  it('applies meta.align="end" to both header and cell, aligns sortable trigger to end, and keeps cards start-aligned', async () => {
    const alignedColumns = col.columns([
      col.accessor('code', {
        header: 'کد سفارش',
        cell: ({ cell }) => <cell.LtrCell />,
      }),
      col.accessor('total', {
        header: 'مبلغ کل',
        cell: ({ cell }) => <cell.MoneyCell />,
        meta: { align: 'end' },
      }),
      col.accessor('customer', {
        header: 'مشتری',
        cell: ({ cell }) => <cell.TextCell />,
        meta: { align: 'end' },
      }),
    ])

    const view = renderList<Row>({
      search: listSearch,
      columns: alignedColumns,
      fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
      layout: 'table',
    })
    await screen.findByText('ORD-1000')

    const codeHead = screen.getByRole('columnheader', { name: 'کد سفارش' })
    expect(codeHead.className).not.toContain('text-end')

    const totalButton = screen.getByRole('button', { name: /مبلغ کل/ })
    const totalHead = totalButton.closest('th')!
    expect(totalHead.className).toContain('text-end')
    expect(totalButton.className).toContain('-me-2')
    expect(totalButton.className).toContain('ms-auto')
    expect(totalButton.className).toContain('justify-end')
    expect(totalButton.className).not.toContain('-ms-2')

    const customerHead = screen.getByRole('columnheader', { name: 'مشتری' })
    expect(customerHead.className).toContain('text-end')

    const cells = within(bodyRows()[0]).getAllByRole('cell')
    expect(cells[0].className).not.toContain('text-end')
    expect(cells[1].className).toContain('text-end')
    expect(cells[2].className).toContain('text-end')

    view.unmount()

    renderList<Row>({
      search: listSearch,
      columns: alignedColumns,
      fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
      layout: 'cards',
    })
    await screen.findByText('ORD-1000')
    const card = screen.getAllByRole('listitem')[0]
    for (const dd of card.querySelectorAll('dd')) {
      expect(dd.className).not.toContain(' text-end')
    }
  })

  it('applies meta.hideBelow classes to both headers and cells', async () => {
    const responsiveColumns = col.columns([
      col.accessor('code', {
        header: 'کد',
        cell: ({ cell }) => <cell.LtrCell />,
      }),
      col.accessor('customer', {
        header: 'مشتری',
        cell: ({ cell }) => <cell.TextCell />,
        meta: { hideBelow: 'md' },
      }),
      col.accessor('status', {
        header: 'وضعیت',
        cell: ({ cell }) => <cell.TextCell />,
        meta: { hideBelow: 'lg' },
      }),
      col.accessor('total', {
        header: 'مبلغ',
        cell: ({ cell }) => <cell.MoneyCell />,
        meta: { hideBelow: 'xl' },
      }),
    ])

    renderList<Row>({
      search: listSearch,
      columns: responsiveColumns,
      fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
      layout: 'table',
    })
    await screen.findByText('ORD-1000')

    const dataTable = document.querySelector('[data-slot="data-table"]')
    expect(dataTable?.className).toContain('@container/table')

    const heads = screen.getAllByRole('columnheader')
    const cells = within(bodyRows()[0]).getAllByRole('cell')

    expect(heads[0].className).not.toContain('hidden')
    expect(cells[0].className).not.toContain('hidden')

    expect(heads[1].className).toContain('hidden')
    expect(heads[1].className).toContain('@2xl/table:table-cell')
    expect(cells[1].className).toContain('hidden')
    expect(cells[1].className).toContain('@2xl/table:table-cell')

    expect(heads[2].className).toContain('hidden')
    expect(heads[2].className).toContain('@3xl/table:table-cell')
    expect(cells[2].className).toContain('hidden')
    expect(cells[2].className).toContain('@3xl/table:table-cell')

    expect(heads[3].className).toContain('hidden')
    expect(heads[3].className).toContain('@4xl/table:table-cell')
    expect(cells[3].className).toContain('hidden')
    expect(cells[3].className).toContain('@4xl/table:table-cell')
  })

  it('announces settled result counts, no-results, and errors politely via sr-only output', async () => {
    let resolveFetch: (value: ListPage<Row>) => void = () => {}
    const { unmount } = renderList<Row>({
      search: listSearch,
      columns,
      fetch: () =>
        new Promise<ListPage<Row>>((resolve) => {
          resolveFetch = resolve
        }),
      locale: 'en-US',
      layout: 'table',
    })

    // While pending, the live region is empty.
    const status = await waitFor(() => {
      const el = document.querySelector<HTMLOutputElement>(
        'output[data-slot="data-table-status"]',
      )
      expect(el).toBeTruthy()
      return el!
    })
    expect(status.className).toContain('sr-only')
    expect(status.getAttribute('aria-live')).toBe('polite')
    expect(status.parentElement).toBe(document.body)
    expect(status.textContent).toBe('')

    resolveFetch({ items: rows.slice(0, 2), total: 2 })
    await waitFor(() => expect(status.textContent).toBe('2 results found.'))
    unmount()

    // No-results announcement in card mode (rendered once).
    const emptyView = renderList<Row>({
      search: listSearch,
      columns,
      fetch: () => ({ items: [], total: 0 }),
      url: '/list?q=nothing',
      locale: 'en-US',
      layout: 'cards',
    })
    await waitFor(() => {
      const outputs = document.querySelectorAll(
        'output[data-slot="data-table-status"]',
      )
      expect(outputs).toHaveLength(1)
      expect(outputs[0]?.textContent).toBe('No results found.')
    })
    emptyView.unmount()

    // Error announcement in Persian.
    renderList<Row>({
      search: listSearch,
      columns,
      fetch: () => Promise.reject(new Error('network')),
      locale: 'fa-IR',
    })
    await waitFor(() =>
      expect(
        document.querySelector('output[data-slot="data-table-status"]')
          ?.textContent,
      ).toBe('بارگذاری فهرست ناموفق بود.'),
    )
  })

  it('gates the sticky actions column divider behind data-end-overflow', async () => {
    const withActions = col.columns([
      col.accessor('code', {
        header: 'کد',
        cell: ({ cell }) => <cell.LtrCell />,
      }),
      col.display({
        id: 'actions',
        header: '',
        cell: () => <button type="button">ویرایش</button>,
      }),
    ])
    renderList<Row>({
      search: listSearch,
      columns: withActions,
      fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
      layout: 'table',
    })
    await screen.findByText('ORD-1000')
    const actionCell = screen
      .getByRole('button', { name: 'ویرایش' })
      .closest('td')!
    // Border divider is conditional on [data-end-overflow], never unconditional.
    expect(actionCell.className).toContain(
      '[[data-slot=data-table][data-end-overflow]_&]:shadow-[inset_1px_0_0_var(--border)]',
    )
    expect(actionCell.className).not.toMatch(
      /(?:^|\s)shadow-\[inset_1px_0_0_var\(--border\)\]/,
    )
  })

  it('keeps server search keys available in cards when TanStack column sorting is disabled', async () => {
    renderList<Row>({
      search: tableSearch({ sort: ['code'] }),
      columns: col.columns([
        col.accessor('code', { header: 'کد', enableSorting: false }),
      ]),
      fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
      layout: 'cards',
    })
    await screen.findByText('ORD-1000')
    fireEvent.click(screen.getByRole('combobox', { name: 'مرتب‌سازی' }))
    expect(await screen.findAllByRole('option')).toHaveLength(2)
  })

  it('keeps the card sort dropdown for client-side sorting without tableSearch', async () => {
    const sortable = col.columns([col.accessor('code', { header: 'کد' })])
    function ClientSortedCards() {
      const table = useAppTable({
        columns: sortable,
        data: rows.slice(0, 2),
        manualSorting: false,
      })
      return (
        <table.AppTable>
          <table.DataTable layout="cards" />
        </table.AppTable>
      )
    }
    render(
      <RavandProvider locale="fa-IR">
        <ClientSortedCards />
      </RavandProvider>,
    )
    await screen.findByText('ORD-1000')
    fireEvent.click(screen.getByRole('combobox', { name: 'مرتب‌سازی' }))
    expect(await screen.findAllByRole('option')).toHaveLength(2)
  })

  it('hides the card sort dropdown when no columns are sortable or sorting is not wired', async () => {
    const unsortableSearch = tableSearch({ filters: {} })
    const simpleCols = col.columns([
      col.accessor('code', {
        header: 'کد',
        cell: ({ cell }) => <cell.LtrCell />,
      }),
      col.accessor('customer', {
        header: 'مشتری',
        cell: ({ cell }) => <cell.TextCell />,
      }),
    ])
    // Case 1: tableSearch with no sort keys.
    const view1 = renderList<Row>({
      search: unsortableSearch,
      columns: simpleCols,
      fetch: () => ({ items: rows.slice(0, 1), total: 1 }),
      layout: 'cards',
    })
    await screen.findByText('ORD-1000')
    expect(screen.queryByRole('combobox', { name: 'مرتب‌سازی' })).toBeNull()
    view1.unmount()

    // Case 2: plain useAppTable({ columns, data }) without useTableSearch or manualSorting: false.
    function PlainCards() {
      const table = useAppTable({ columns: simpleCols, data: rows.slice(0, 1) })
      expect(table.options.onSortingChange).toBeUndefined()
      return (
        <table.AppTable>
          <table.DataTable layout="cards" />
        </table.AppTable>
      )
    }
    const { unmount } = render(
      <RavandProvider locale="fa-IR">
        <PlainCards />
      </RavandProvider>,
    )
    await screen.findByText('ORD-1000')
    expect(screen.queryByRole('combobox', { name: 'مرتب‌سازی' })).toBeNull()
    unmount()
  })
})
