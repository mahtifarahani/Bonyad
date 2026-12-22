import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as z from 'zod'

import {
  columns,
  fetchRows,
  listSearch,
  STATUS_LABELS,
} from '../../../test/listFixture'
import { dateRange, tableSearch } from '../../search/tableSearch/tableSearch'
import { renderList } from '../../../test/renderList'

const CHANNEL_LABELS = { web: 'وب', app: 'اپ', phone: 'تلفن' }

/** Text, select, multi-select and boolean filters (the fake API ignores the last two). */
const richSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .enum(['pending', 'paid'])
      .optional()
      .meta({ label: 'وضعیت', options: STATUS_LABELS }),
    channel: z
      .array(z.enum(['web', 'app', 'phone']))
      .optional()
      .meta({ label: 'کانال', options: CHANNEL_LABELS }),
    vip: z.boolean().optional().meta({ label: 'ویژه' }),
  },
  sort: ['total'],
  defaultSort: '-total',
  pageSize: 20,
})

const channels = (...values: string[]) =>
  `channel=${encodeURIComponent(JSON.stringify(values))}`

const desktopWidth = window.innerWidth
afterEach(() => {
  window.innerWidth = desktopWidth
  vi.unstubAllGlobals()
})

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

  it('renders a DateRangePicker for dateRange() with .meta() and no .optional()', async () => {
    const dated = tableSearch({
      filters: {
        createdAt: dateRange().meta({ label: 'تاریخ ثبت' }),
        shippedAt: dateRange().meta({ label: 'تاریخ ارسال' }).optional(),
        q: z.string().optional().meta({ label: 'جستجو' }),
      },
      sort: ['total'],
      defaultSort: '-total',
    })
    renderList({ search: dated, columns, fetch: fetchRows })
    await screen.findByText('ORD-1044')
    // DateRangePicker's trigger is a button named by the filter label; never a search box.
    expect(screen.getByRole('button', { name: /تاریخ ثبت/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /تاریخ ارسال/ })).toBeTruthy()
    expect(screen.queryByRole('searchbox', { name: 'تاریخ ثبت' })).toBeNull()
  })

  it('opens a Gregorian calendar for dateRange() in an LTR panel', async () => {
    renderList({
      search: tableSearch({
        filters: { createdAt: dateRange().meta({ label: 'Created' }) },
        sort: ['total'],
        defaultSort: '-total',
      }),
      columns,
      fetch: fetchRows,
      url: '/list?createdAt=2026-12-01~2026-12-06',
      dir: 'ltr',
    })
    const trigger = await screen.findByRole('button', { name: /^Created/ })
    expect(trigger.textContent).toBe('Dec 1, 2026 – Dec 6, 2026')
    fireEvent.click(trigger)
    expect(
      await screen.findByRole('grid', { name: 'December 2026' }),
    ).toBeTruthy()
  })

  it('shows active filters as chips; a chip removes only its own value', async () => {
    const { search } = renderList({
      search: richSearch,
      columns,
      fetch: fetchRows,
      url: `/list?status=paid&${channels('web', 'app')}`,
    })
    const chips = await screen.findByRole('group', { name: 'فیلترهای فعال' })
    expect(
      within(chips)
        .getAllByRole('button')
        .map((chip) => chip.getAttribute('aria-label') ?? chip.textContent),
    ).toEqual([
      'حذف فیلتر وضعیت: پرداخت‌شده',
      'حذف فیلتر کانال: وب',
      'حذف فیلتر کانال: اپ',
      'پاک کردن فیلترها',
    ])
    // The only «clear filters» button on the page (the drawer is mobile only).
    expect(
      screen.getAllByRole('button', { name: 'پاک کردن فیلترها' }),
    ).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: 'حذف فیلتر کانال: وب' }))
    await waitFor(() =>
      expect(search()).toEqual({ status: 'paid', channel: ['app'] }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'حذف فیلتر وضعیت: پرداخت‌شده' }),
    )
    await waitFor(() => expect(search()).toEqual({ channel: ['app'] }))
    fireEvent.click(screen.getByRole('button', { name: 'حذف فیلتر کانال: اپ' }))
    await waitFor(() => expect(search()).toEqual({}))
    expect(screen.queryByRole('group', { name: 'فیلترهای فعال' })).toBeNull()
  })

  it('shows the picked value on an active select trigger', async () => {
    renderList({
      search: richSearch,
      columns,
      fetch: fetchRows,
      url: '/list?status=paid&vip=true',
    })
    const status = await screen.findByRole('combobox', { name: 'وضعیت' })
    expect(status.textContent).toContain('وضعیت: پرداخت‌شده')
    expect(status.hasAttribute('data-active')).toBe(true)
    const vip = screen.getByRole('combobox', { name: 'ویژه' })
    expect(vip.textContent).toContain('ویژه: بله')
  })

  it('clears the search box at once, without waiting for the debounce', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      url: '/list?q=ORD-100',
    })
    const box = await screen.findByRole('searchbox', { name: 'جستجو' })
    expect((box as HTMLInputElement).value).toBe('ORD-100')
    const started = Date.now()
    fireEvent.click(screen.getByRole('button', { name: 'پاک کردن' }))
    await waitFor(() => expect(search()).toEqual({}), { timeout: 250 })
    expect(Date.now() - started).toBeLessThan(250)
    expect((box as HTMLInputElement).value).toBe('')
    expect(screen.queryByRole('button', { name: 'پاک کردن' })).toBeNull()
  })

  it('shows picked options on the multi-select trigger, then their count, and clears them', async () => {
    // jsdom has no ResizeObserver or scrollIntoView; cmdk (Command) uses both.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    Element.prototype.scrollIntoView ??= () => {}
    const { search } = renderList({
      search: richSearch,
      columns,
      fetch: fetchRows,
    })
    const trigger = await screen.findByRole('button', { name: 'کانال' })
    expect(trigger.hasAttribute('data-active')).toBe(false)
    fireEvent.click(trigger)
    const list = await screen.findByRole('dialog', { name: 'کانال' })

    fireEvent.click(within(list).getByRole('option', { name: 'وب' }))
    await waitFor(() => expect(search()).toEqual({ channel: ['web'] }))
    expect(trigger.hasAttribute('data-active')).toBe(true)
    expect(trigger.textContent).toContain('وب')

    fireEvent.click(within(list).getByRole('option', { name: 'اپ' }))
    await waitFor(() => expect(search()).toEqual({ channel: ['web', 'app'] }))
    expect(trigger.textContent).toContain('وب')
    expect(trigger.textContent).toContain('اپ')

    fireEvent.click(within(list).getByRole('option', { name: 'تلفن' }))
    await waitFor(() =>
      expect(search()).toEqual({ channel: ['web', 'app', 'phone'] }),
    )
    expect(trigger.textContent).toContain('۳')
    expect(trigger.textContent).not.toContain('وب')

    fireEvent.click(within(list).getByRole('option', { name: 'پاک کردن' }))
    await waitFor(() => expect(search()).toEqual({}))
    expect(trigger.textContent).toBe('کانال')
    expect(within(list).queryByRole('option', { name: 'پاک کردن' })).toBeNull()
  })

  it('on mobile keeps the search box in the bar and moves the other filters into a drawer', async () => {
    window.innerWidth = 375
    const { search } = renderList({
      search: richSearch,
      columns,
      fetch: fetchRows,
    })
    expect(await screen.findByRole('searchbox', { name: 'جستجو' })).toBeTruthy()
    expect(screen.queryByRole('combobox', { name: 'وضعیت' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'کانال' })).toBeNull()
    // The column menu shrinks to an icon button that keeps its name.
    expect(screen.getByRole('button', { name: 'ستون‌ها' }).textContent).toBe('')

    fireEvent.click(screen.getByRole('button', { name: 'فیلترها' }))
    const drawer = await screen.findByRole('dialog', { name: 'فیلترها' })
    // The search box stays outside the drawer.
    expect(within(drawer).queryByRole('searchbox')).toBeNull()

    // Short option lists are toggles; tapping the pressed one clears it.
    fireEvent.click(within(drawer).getByRole('button', { name: 'پرداخت‌شده' }))
    await waitFor(() => expect(search()).toEqual({ status: 'paid' }))
    expect(
      within(drawer)
        .getByRole('button', { name: 'پرداخت‌شده' })
        .getAttribute('aria-pressed'),
    ).toBe('true')

    // Multi-select is a list of checkboxes, applied live.
    fireEvent.click(within(drawer).getByRole('checkbox', { name: 'وب' }))
    await waitFor(() =>
      expect(search()).toEqual({ status: 'paid', channel: ['web'] }),
    )
    fireEvent.click(within(drawer).getByRole('checkbox', { name: 'تلفن' }))
    await waitFor(() =>
      expect(search()).toEqual({ status: 'paid', channel: ['web', 'phone'] }),
    )
    fireEvent.click(within(drawer).getByRole('button', { name: 'بله' }))
    await waitFor(() =>
      expect(search()).toEqual({
        status: 'paid',
        channel: ['web', 'phone'],
        vip: true,
      }),
    )

    fireEvent.click(within(drawer).getByRole('button', { name: 'پرداخت‌شده' }))
    await waitFor(() =>
      expect(search()).toEqual({ channel: ['web', 'phone'], vip: true }),
    )

    // The trigger counts the filters hidden in the drawer.
    expect(
      screen.getByRole('button', { name: 'فیلترها، ۲ فعال', hidden: true })
        .textContent,
    ).toContain('۲')

    fireEvent.click(within(drawer).getByRole('button', { name: /^نمایش/ }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'فیلترها' })).toBeNull(),
    )
    expect(
      screen.getByRole('button', { name: 'حذف فیلتر کانال: تلفن' }),
    ).toBeTruthy()
  })

  it('on mobile clears every filter from the drawer footer and shows the result count', async () => {
    window.innerWidth = 375
    const { search } = renderList({
      search: richSearch,
      columns,
      fetch: fetchRows,
      url: '/list?status=paid',
    })
    fireEvent.click(
      await screen.findByRole('button', { name: 'فیلترها، ۱ فعال' }),
    )
    const drawer = await screen.findByRole('dialog', { name: 'فیلترها' })
    // 45 rows, half of them paid.
    await waitFor(() =>
      expect(
        within(drawer).getByRole('button', { name: 'نمایش ۲۲ نتیجه' }),
      ).toBeTruthy(),
    )
    fireEvent.click(
      within(drawer).getByRole('button', { name: 'پاک کردن فیلترها' }),
    )
    await waitFor(() => expect(search()).toEqual({}))
    expect(
      (
        within(drawer).getByRole('button', {
          name: 'پاک کردن فیلترها',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true)
  })
})
