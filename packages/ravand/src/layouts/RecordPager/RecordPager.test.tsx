import {
  QueryClient,
  QueryClientProvider,
  queryOptions,
} from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { type ReactNode, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../app'
import {
  clearRememberedLists,
  saveRememberedList,
  useRememberList,
} from './listMemory'
import { RecordPager, useRecordPager } from './RecordPager'

function renderWithQuery(ui: ReactNode, locale = 'fa-IR', dir?: 'rtl' | 'ltr') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <RavandProvider locale={locale} dir={dir} theme={false}>
        {ui}
      </RavandProvider>
    </QueryClientProvider>,
  )
}

interface Order {
  id: string
  code: string
}

const ALL_ORDERS: Order[] = [
  { id: '1', code: 'ORD-1' },
  { id: '2', code: 'ORD-2' },
  { id: '3', code: 'ORD-3' },
  { id: '4', code: 'ORD-4' },
]

const ordersQuery = (search: { page?: number; pageSize?: number }) => {
  const page = search.page ?? 1
  const pageSize = search.pageSize ?? 2
  const start = (page - 1) * pageSize
  return queryOptions({
    queryKey: ['orders', page, pageSize],
    queryFn: async () => ({
      items: ALL_ORDERS.slice(start, start + pageSize),
      total: ALL_ORDERS.length,
    }),
  })
}

afterEach(() => {
  clearRememberedLists()
})

describe('RecordPager', () => {
  it('moves across records and page boundaries with buttons and ArrowRight / ArrowLeft', async () => {
    saveRememberedList('orders', { page: 1, pageSize: 2 })

    function DetailHost() {
      const [id, setId] = useState('1')
      const pager = useRecordPager({
        list: 'orders',
        query: ordersQuery,
        isCurrent: (item) => item.id === id,
        onOpen: (item) => setId(item.id),
        defaultPageSize: 2,
      })
      return (
        <div>
          <span data-testid="current">{id}</span>
          <RecordPager {...pager} record="سفارش" />
        </div>
      )
    }

    renderWithQuery(<DetailHost />, 'fa-IR')

    expect(await screen.findByText('۱ از ۴')).toBeTruthy()
    expect(
      (screen.getByRole('button', { name: 'سفارش قبلی' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)

    // In RTL (fa-IR), ArrowLeft matches the left-pointing Next button: 1 -> 2 on page 1.
    fireEvent.keyDown(document.body, { key: 'ArrowLeft', code: 'ArrowLeft' })
    expect(await screen.findByText('۲ از ۴')).toBeTruthy()
    expect(screen.getByTestId('current').textContent).toBe('2')

    // Crossing from end of page 1 (id=2) to start of page 2 (id=3).
    const nextBtn = screen.getByRole('button', { name: 'سفارش بعدی' })
    await waitFor(() =>
      expect((nextBtn as HTMLButtonElement).disabled).toBe(false),
    )
    fireEvent.click(nextBtn)
    expect(await screen.findByText('۳ از ۴')).toBeTruthy()
    expect(screen.getByTestId('current').textContent).toBe('3')

    // In RTL (fa-IR), ArrowRight matches the right-pointing Previous button: 3 -> 2.
    const prevBtn = screen.getByRole('button', { name: 'سفارش قبلی' })
    await waitFor(() =>
      expect((prevBtn as HTMLButtonElement).disabled).toBe(false),
    )
    fireEvent.keyDown(document.body, { key: 'ArrowRight', code: 'ArrowRight' })
    expect(await screen.findByText('۲ از ۴')).toBeTruthy()
    expect(screen.getByTestId('current').textContent).toBe('2')
  })

  it('swaps ArrowLeft / ArrowRight hotkeys and aria-keyshortcuts in RTL vs LTR', () => {
    const onPrevRtl = vi.fn<() => void>()
    const onNextRtl = vi.fn<() => void>()
    const rtlView = renderWithQuery(
      <RecordPager
        index={2}
        total={5}
        onPrevious={onPrevRtl}
        onNext={onNextRtl}
        record="سفارش"
      />,
      'fa-IR',
      'rtl',
    )
    expect(
      screen
        .getByRole('button', { name: 'سفارش بعدی' })
        .getAttribute('aria-keyshortcuts'),
    ).toBe('ArrowLeft')
    expect(
      screen
        .getByRole('button', { name: 'سفارش قبلی' })
        .getAttribute('aria-keyshortcuts'),
    ).toBe('ArrowRight')

    fireEvent.keyDown(document.body, { key: 'ArrowLeft', code: 'ArrowLeft' })
    expect(onNextRtl).toHaveBeenCalledTimes(1)
    expect(onPrevRtl).not.toHaveBeenCalled()

    fireEvent.keyDown(document.body, { key: 'ArrowRight', code: 'ArrowRight' })
    expect(onPrevRtl).toHaveBeenCalledTimes(1)
    rtlView.unmount()

    const onPrevLtr = vi.fn<() => void>()
    const onNextLtr = vi.fn<() => void>()
    renderWithQuery(
      <RecordPager
        index={2}
        total={5}
        onPrevious={onPrevLtr}
        onNext={onNextLtr}
        record="order"
      />,
      'en-US',
      'ltr',
    )
    expect(
      screen
        .getByRole('button', { name: 'Next order' })
        .getAttribute('aria-keyshortcuts'),
    ).toBe('ArrowRight')
    expect(
      screen
        .getByRole('button', { name: 'Previous order' })
        .getAttribute('aria-keyshortcuts'),
    ).toBe('ArrowLeft')

    fireEvent.keyDown(document.body, { key: 'ArrowRight', code: 'ArrowRight' })
    expect(onNextLtr).toHaveBeenCalledTimes(1)
    expect(onPrevLtr).not.toHaveBeenCalled()

    fireEvent.keyDown(document.body, { key: 'ArrowLeft', code: 'ArrowLeft' })
    expect(onPrevLtr).toHaveBeenCalledTimes(1)
  })

  it('renders nothing when no list was remembered and no fallback is given', () => {
    const strictQuery = vi.fn<
      (search: { page: number; sort: string }) => ReturnType<typeof ordersQuery>
    >((search) => {
      // Would throw if called with `{}` when no list is remembered.
      const dir = search.sort.startsWith('-') ? 'desc' : 'asc'
      return queryOptions({
        queryKey: ['orders', search.page, dir],
        queryFn: async () => ({ items: ALL_ORDERS, total: ALL_ORDERS.length }),
      })
    })
    function EmptyHost() {
      const pager = useRecordPager({
        list: 'orders',
        query: strictQuery,
        isCurrent: (item) => item.id === '1',
        onOpen: vi.fn<(item: Order) => void>(),
      })
      return <RecordPager {...pager} record="order" />
    }
    renderWithQuery(<EmptyHost />, 'en-US')
    expect(document.querySelector('[data-slot="record-pager"]')).toBeNull()
    expect(strictQuery).not.toHaveBeenCalled()
  })

  it('does not invoke query with page 0 on the first page and reads { data, meta } envelopes', async () => {
    saveRememberedList('orders', { page: 1, pageSize: 2 })
    const pages: number[] = []
    const envelopeQuery = (search: { page?: number; pageSize?: number }) => {
      const page = search.page ?? 1
      pages.push(page)
      const pageSize = search.pageSize ?? 2
      const start = (page - 1) * pageSize
      return queryOptions({
        queryKey: ['orders-envelope', page, pageSize],
        queryFn: async () => ({
          data: ALL_ORDERS.slice(start, start + pageSize),
          meta: { total: ALL_ORDERS.length },
        }),
      })
    }

    function EnvelopeHost() {
      const pager = useRecordPager({
        list: 'orders',
        query: envelopeQuery,
        isCurrent: (item) => (item as Order).id === '1',
        onOpen: vi.fn<(item: unknown) => void>(),
        defaultPageSize: 2,
      })
      return <RecordPager {...pager} record="order" />
    }

    renderWithQuery(<EnvelopeHost />, 'en-US')
    expect(await screen.findByText('1 of 4')).toBeTruthy()
    expect(pages).not.toContain(0)
  })

  it('remembers list search via useRememberList and formats English counter', async () => {
    function ListView({ onOpen }: { onOpen: () => void }) {
      useRememberList('orders', { page: 1, pageSize: 2 })
      return (
        <button type="button" onClick={onOpen}>
          Open ORD-1
        </button>
      )
    }
    function DetailView() {
      const pager = useRecordPager({
        list: 'orders',
        query: ordersQuery,
        isCurrent: (item) => item.id === '1',
        onOpen: vi.fn<(item: Order) => void>(),
        defaultPageSize: 2,
      })
      return <RecordPager {...pager} record="order" />
    }
    function App() {
      const [open, setOpen] = useState(false)
      return open ? <DetailView /> : <ListView onOpen={() => setOpen(true)} />
    }
    renderWithQuery(<App />, 'en-US')
    fireEvent.click(screen.getByRole('button', { name: 'Open ORD-1' }))
    expect(await screen.findByText('1 of 4')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Next order' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Previous order' })).toBeTruthy()
  })

  it('uses 40px phone touch targets, keeps 4-digit counters on one line, and mirrors arrows in RTL', () => {
    renderWithQuery(
      <RecordPager
        index={1204}
        total={3981}
        onPrevious={vi.fn<() => void>()}
        onNext={vi.fn<() => void>()}
        record="order"
      />,
      'en-US',
    )
    const nav = screen.getByRole('navigation', { name: 'Record navigation' })
    expect(nav.hasAttribute('dir')).toBe(false)
    expect(nav.querySelector('[dir="ltr"]')).toBeNull()
    const prevBtn = screen.getByRole('button', { name: 'Previous order' })
    const nextBtn = screen.getByRole('button', { name: 'Next order' })
    expect(prevBtn.className).toContain('max-md:size-10')
    expect(nextBtn.className).toContain('max-md:size-10')
    expect(prevBtn.querySelector('svg')?.getAttribute('class')).toContain(
      'rtl:rotate-180',
    )
    expect(nextBtn.querySelector('svg')?.getAttribute('class')).toContain(
      'rtl:rotate-180',
    )
    const counter = screen.getByText('1,204 of 3,981')
    expect(counter.className).toContain('whitespace-nowrap')
    expect(counter.className).toContain('tabular-nums')
    expect(counter.className).toContain('min-w-18')
    expect(counter.className).not.toContain('md:min-w-18')
  })

  it('points Previous right and Next left in RTL while keeping Persian labels and callbacks', () => {
    const onPrevious = vi.fn<() => void>()
    const onNext = vi.fn<() => void>()
    renderWithQuery(
      <RecordPager
        index={2}
        total={5}
        onPrevious={onPrevious}
        onNext={onNext}
        record="سفارش"
      />,
      'fa-IR',
    )
    const nav = screen.getByRole('navigation', { name: 'جابه‌جایی در فهرست' })
    expect(nav.querySelector('[dir="ltr"]')).toBeNull()
    const prevBtn = screen.getByRole('button', { name: 'سفارش قبلی' })
    const nextBtn = screen.getByRole('button', { name: 'سفارش بعدی' })
    expect(prevBtn.querySelector('svg')?.getAttribute('class')).toContain(
      'rtl:rotate-180',
    )
    expect(nextBtn.querySelector('svg')?.getAttribute('class')).toContain(
      'rtl:rotate-180',
    )
    fireEvent.click(prevBtn)
    fireEvent.click(nextBtn)
    expect(onPrevious).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
  })
})
