import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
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
import { FILTER_DEBOUNCE_MS } from './FilterControl'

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

/**
 * Holds the debounce timers, so a test decides when the pause is over and a slow machine can't end
 * it early. Every other timer runs as usual.
 */
function holdDebounce() {
  const held = new Map<number, () => void>()
  const { setTimeout: start, clearTimeout: stop } = globalThis
  let next = -1
  vi.stubGlobal('setTimeout', (run: () => void, ms?: number) => {
    if (ms !== FILTER_DEBOUNCE_MS) return start(run, ms)
    held.set(next, run)
    return next--
  })
  vi.stubGlobal('clearTimeout', (id: number) => {
    if (!held.delete(id)) stop(id)
  })
  return {
    pending: () => held.size,
    /** The pause is over: runs what was not cancelled. */
    end: () =>
      act(async () => {
        const runs = [...held.values()]
        held.clear()
        for (const run of runs) run()
      }),
  }
}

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
    const debounce = holdDebounce()
    fireEvent.change(box, { target: { value: 'ORD-10' } })
    fireEvent.change(box, { target: { value: 'ORD-100' } })
    // One timer for both changes, and the URL waits for it.
    expect(debounce.pending()).toBe(1)
    expect(search()).toEqual({ page: 2 })
    await debounce.end()
    await waitFor(() => expect(search()).toEqual({ q: 'ORD-100' }))
    expect(await screen.findByText('ORD-1009')).toBeTruthy()
  })

  it('does not pull the user back to the list when they leave before the debounce', async () => {
    const { router } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
    })
    const box = await screen.findByRole('searchbox', { name: 'جستجو' })
    const debounce = holdDebounce()
    fireEvent.change(box, { target: { value: 'ORD-100' } })
    expect(debounce.pending()).toBe(1)
    await router.navigate({ to: '/list/$id' as string, params: { id: '7' } })
    expect(await screen.findByText('صفحهٔ جزئیات')).toBeTruthy()
    // Leaving neither leaves a timer behind nor reports the draft to the list's URL.
    await debounce.end()
    await act(() => router.load())
    expect(router.state.location.pathname).toBe('/list/7')
    expect(screen.getByText('صفحهٔ جزئیات')).toBeTruthy()
  })

  it('builds a Select for an enum filter, and clears every filter', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
    })
    const trigger = await screen.findByRole('combobox', { name: 'وضعیت' })
    // Empty: only the label, like a multi-select filter; «همه» is an item of the menu.
    expect(trigger.textContent).toContain('وضعیت')
    expect(trigger.textContent).not.toContain('همه')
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
      locale: 'en-US',
    })
    const trigger = await screen.findByRole('button', { name: /^Created/ })
    // The label stays next to the value, like every other filter.
    expect(within(trigger).getByText('Dec 1, 2026 – Dec 6, 2026')).toBeTruthy()
    expect(trigger.textContent).toContain('Created')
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
    expect(within(status).getByText('پرداخت‌شده')).toBeTruthy()
    expect(status.hasAttribute('data-active')).toBe(true)
    const vip = screen.getByRole('combobox', { name: 'ویژه' })
    expect(within(vip).getByText('بله')).toBeTruthy()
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
    // The debounce never ends here: only an immediate report changes the URL.
    holdDebounce()
    fireEvent.click(screen.getByRole('button', { name: 'پاک کردن' }))
    await waitFor(() => expect(search()).toEqual({}))
    expect((box as HTMLInputElement).value).toBe('')
    expect(screen.queryByRole('button', { name: 'پاک کردن' })).toBeNull()
  })

  it('shows picked options on the multi-select trigger, then their count, and clears them', async () => {
    // jsdom has no ResizeObserver or scrollIntoView; Command uses both.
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

  it('searches a long single-choice filter, and picks one', async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    Element.prototype.scrollIntoView ??= () => {}
    const drivers = Object.fromEntries(
      Array.from({ length: 34 }, (_, i) => [`d${i}`, `راننده ${i}`]),
    )
    const { search } = renderList({
      search: tableSearch({
        filters: {
          driver: z
            .string()
            .optional()
            .meta({ label: 'راننده', options: drivers }),
        },
      }),
      columns,
      fetch: fetchRows,
    })
    const open = async () => {
      fireEvent.click(await screen.findByRole('button', { name: /^راننده/ }))
      return screen.findByRole('dialog', { name: 'راننده' })
    }
    let list = await open()
    fireEvent.change(within(list).getByPlaceholderText('راننده'), {
      target: { value: 'راننده 33' },
    })
    await waitFor(() =>
      expect(within(list).getAllByRole('option')).toHaveLength(1),
    )
    fireEvent.click(within(list).getByRole('option', { name: 'راننده 33' }))
    await waitFor(() => expect(search()).toEqual({ driver: 'd33' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    list = await open()
    fireEvent.click(within(list).getByRole('option', { name: 'پاک کردن' }))
    await waitFor(() => expect(search()).toEqual({}))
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

  it('renders server-loaded options for string and string-array filters, keeps URL values while loading, and shows labels in chips and mobile drawer', async () => {
    const serverSchema = tableSearch({
      filters: {
        assignee: z.string().optional().meta({ label: 'مسئول' }),
        warehouses: z.array(z.string()).optional().meta({ label: 'انبار' }),
        region: z
          .string()
          .optional()
          .meta({ label: 'منطقه', options: { north: 'شمال', south: 'جنوب' } }),
      },
      sort: ['total'],
      defaultSort: '-total',
    })
    const warehouseParam = encodeURIComponent(JSON.stringify(['w1']))

    // While server options are still loading (`undefined`), URL values stay intact and raw ids stay hidden.
    const loading = renderList({
      search: serverSchema,
      columns,
      fetch: fetchRows,
      url: `/list?assignee=d1&warehouses=${warehouseParam}`,
      searchOptions: {
        options: { assignee: undefined, warehouses: undefined },
      },
    })
    const assigneeTrigger = await screen.findByRole('combobox', {
      name: 'مسئول',
    })
    expect(within(assigneeTrigger).queryByText('d1')).toBeNull()
    const warehouseTrigger = screen.getByRole('button', { name: 'انبار' })
    expect(within(warehouseTrigger).queryByText('w1')).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'حذف فیلتر مسئول: d1' }),
    ).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'حذف فیلتر انبار: w1' }),
    ).toBeNull()
    expect(screen.queryByRole('group', { name: 'فیلترهای فعال' })).toBeNull()
    expect(screen.getByRole('combobox', { name: 'منطقه' })).toBeTruthy()
    expect(loading.search()).toEqual({ assignee: 'd1', warehouses: ['w1'] })
    loading.unmount()

    // Once options arrive, desktop select, chips and mobile drawer all show labels.
    const assigneeLabels = { d1: 'دکتر سارا', d2: 'دکتر رضا' }
    const warehouseLabels = { w1: 'انبار مرکزی', w2: 'انبار غرب' }
    window.innerWidth = 375
    renderList({
      search: serverSchema,
      columns,
      fetch: fetchRows,
      url: `/list?assignee=d1&warehouses=${warehouseParam}`,
      searchOptions: {
        options: { assignee: assigneeLabels, warehouses: warehouseLabels },
      },
    })
    expect(
      await screen.findByRole('button', { name: 'حذف فیلتر مسئول: دکتر سارا' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'حذف فیلتر انبار: انبار مرکزی' }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'فیلترها، ۲ فعال' }))
    const drawer = await screen.findByRole('dialog', { name: 'فیلترها' })
    expect(
      within(drawer).getByRole('button', { name: 'دکتر سارا' }),
    ).toBeTruthy()
    expect(
      within(drawer).getByRole('checkbox', { name: 'انبار مرکزی' }),
    ).toBeTruthy()
  })

  it('keeps hidden filters in the URL without drawing them or clearing them on clear filters', async () => {
    const tabbedSchema = tableSearch({
      filters: {
        view: z.enum(['all', 'mine']).optional().meta({ hidden: true }),
        status: z
          .enum(['pending', 'paid'])
          .optional()
          .meta({ label: 'وضعیت', options: STATUS_LABELS }),
      },
      sort: ['total'],
      defaultSort: '-total',
    })
    const { search } = renderList({
      search: tabbedSchema,
      columns,
      fetch: fetchRows,
      url: '/list?view=mine&status=paid',
    })
    expect(await screen.findByRole('combobox', { name: 'وضعیت' })).toBeTruthy()
    expect(screen.queryByRole('combobox', { name: 'view' })).toBeNull()
    expect(screen.queryByRole('button', { name: /view/ })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'پاک کردن فیلترها' }))
    await waitFor(() => expect(search()).toEqual({ view: 'mine' }))
    // With only the hidden key set, the active-filters bar is hidden.
    expect(
      screen.queryByRole('button', { name: 'پاک کردن فیلترها' }),
    ).toBeNull()
  })

  it('passes generated filters as the second argument to children so custom controls can sit beside them', async () => {
    const { search } = renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
      toolbar: (bind, filters) => (
        <>
          {filters}
          <button
            type="button"
            onClick={() => bind('status').onValueChange('paid')}
          >
            فقط پرداخت‌شده
          </button>
        </>
      ),
    })
    expect(await screen.findByRole('searchbox', { name: 'جستجو' })).toBeTruthy()
    expect(screen.getByRole('combobox', { name: 'وضعیت' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'فقط پرداخت‌شده' }))
    await waitFor(() => expect(search()).toEqual({ status: 'paid' }))
  })

  it('sizes the search box flexibly on tablet and desktop so filters stay on one row', async () => {
    renderList({
      search: richSearch,
      columns,
      fetch: fetchRows,
    })
    const box = await screen.findByRole('searchbox', { name: 'جستجو' })
    const group = box.closest('[data-slot="input-group"]')
    expect(group?.className).toContain('sm:min-w-36')
    expect(group?.className).toContain('sm:max-w-80')
    expect(group?.className).toContain('sm:flex-1')
  })

  it('does not yank focus to the search box on / while focus is inside an overlay', async () => {
    renderList({
      search: listSearch,
      columns,
      fetch: fetchRows,
    })
    const box = await screen.findByRole('searchbox', { name: 'جستجو' })

    const overlay = document.createElement('div')
    overlay.setAttribute('role', 'dialog')
    const overlayButton = document.createElement('button')
    overlayButton.textContent = 'Inside overlay'
    overlay.appendChild(overlayButton)
    document.body.appendChild(overlay)
    try {
      overlayButton.focus()
      fireEvent.keyDown(overlayButton, { key: '/', code: 'Slash' })
      expect(document.activeElement).toBe(overlayButton)
      expect(document.activeElement).not.toBe(box)
    } finally {
      overlay.remove()
    }

    document.body.focus()
    fireEvent.keyDown(document.body, { key: '/', code: 'Slash' })
    expect(document.activeElement).toBe(box)
  })
})
