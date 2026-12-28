import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@bonyad/ui/button'
import { Switch } from '@bonyad/ui/switch'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as z from 'zod'

import { createQueryClient, RavandProvider } from '../../app'
import { ConfirmButton } from '../../dialog'
import { Form, FormActions, useAppForm, useLeaveGuard } from '../../form'
import { PageLayout } from '../../layouts'
import { guard, type RavandRouterContext } from '../../router'
import {
  actionsColumn,
  createAppColumnHelper,
  dateRange,
  RowAction,
  tableSearch,
  tableSearchMiddlewares,
  useAppTable,
  useTableSearch,
} from '../../table'
import {
  columns,
  fetchRows,
  type Row,
  STATUS_LABELS,
} from '../../test/listFixture'
import { createPanelAgent } from './createPanelAgent'

const CITIES = { teh: 'تهران', shz: 'شیراز' }
const formSchema = z.object({
  customer: z.string().min(1),
  nationalId: z.string().regex(/^\d*$/, 'فقط رقم'),
  amount: z.number().nullable(),
  city: z.string().optional(),
  courier: z.string().optional(),
  due: z.string(),
  gift: z.boolean(),
  note: z.string(),
  secretNote: z.string(),
})
const listSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .enum(['pending', 'paid'])
      .optional()
      .meta({ label: 'وضعیت', options: STATUS_LABELS }),
    tags: z
      .array(z.string())
      .optional()
      .meta({ label: 'شهر', options: CITIES }),
    date: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['total'],
  defaultSort: '-total',
  pageSize: 20,
})
const col = createAppColumnHelper<Row>()

/** Requests that aren't reads. */
const write = vi.fn<(what: string) => Promise<void>>()
const listColumns = [
  ...columns,
  ...col.columns([
    actionsColumn<Row>((row) => (
      <>
        <RowAction label="یادداشت" onClick={() => opened(row.code)}>
          ی
        </RowAction>
        <RowAction
          label="حذف"
          color="destructive"
          onClick={() => void write(`delete ${row.code}`)}
        >
          ح
        </RowAction>
      </>
    )),
  ]),
]
const opened = vi.fn<(code: string) => void>()

function setup(url: string, { fetchDelay = 0 } = {}) {
  const queryClient = createQueryClient()
  const root = createRootRouteWithContext<RavandRouterContext>()({
    component: () => (
      <RavandProvider locale="fa-IR" theme={false}>
        <Outlet />
      </RavandProvider>
    ),
  })
  const app = createRoute({
    getParentRoute: () => root,
    id: 'app',
    beforeLoad: guard(),
    component: () => <Outlet />,
  })
  const orders = createRoute({
    getParentRoute: () => app,
    path: 'orders',
    staticData: { title: 'سفارش‌ها', menu: { order: 1 } },
    validateSearch: listSearch,
    search: { middlewares: tableSearchMiddlewares(listSearch) },
    component: function Orders() {
      const values = orders.useSearch() as Record<string, unknown>
      const query = useQuery({
        queryKey: ['orders', values],
        queryFn: async () => {
          await new Promise((resolve) => setTimeout(resolve, fetchDelay))
          return fetchRows(values)
        },
        placeholderData: keepPreviousData,
      })
      const table = useAppTable({
        ...useTableSearch(orders, listSearch),
        columns: listColumns,
        data: query.data?.items ?? [],
        rowCount: query.data?.total,
      })
      return (
        <PageLayout>
          <table.AppTable>
            <table.DataTableToolbar />
            <table.DataTable query={query} />
            <table.DataTablePagination />
          </table.AppTable>
        </PageLayout>
      )
    },
  })
  const create = createRoute({
    getParentRoute: () => app,
    path: 'create',
    staticData: { title: 'سفارش جدید', menu: { order: 2 } },
    component: function Create() {
      const save = useMutation({ mutationFn: () => write('create') })
      const form = useAppForm({
        defaultValues: {
          customer: 'علی',
          nationalId: '0012345678',
          amount: 5_000 as number | null,
          city: undefined,
          courier: undefined,
          due: '2026-12-01',
          gift: false,
          note: '',
          secretNote: 'محرمانه',
        } as z.input<typeof formSchema>,
        validators: { onChange: formSchema },
        onSubmit: () => save.mutateAsync(),
      })
      useLeaveGuard(form)
      return (
        <PageLayout>
          <Form form={form}>
            <form.AppField name="customer">
              {(field) => <field.Input label="مشتری" agent="readable" />}
            </form.AppField>
            <form.AppField name="nationalId">
              {(field) => <field.Input label="کد ملی" />}
            </form.AppField>
            <form.AppField name="amount">
              {(field) => <field.MoneyInput label="مبلغ" />}
            </form.AppField>
            <form.AppField name="city">
              {(field) => <field.Select label="شهر" options={CITIES} />}
            </form.AppField>
            <form.AppField name="courier">
              {(field) => (
                <field.AsyncCombobox
                  label="پیک"
                  agent="readable"
                  getLabel={(one: { value: string; label: string }) =>
                    one.label
                  }
                  getValue={(one: { value: string; label: string }) =>
                    one.value
                  }
                  query={(q) => ({
                    queryKey: ['couriers', q],
                    queryFn: async () => {
                      await new Promise((resolve) => setTimeout(resolve, 30))
                      return [
                        { value: 'p1', label: 'پیک شمال' },
                        { value: 'p2', label: 'پیک جنوب' },
                      ].filter((one) => q && one.label.includes(q))
                    },
                  })}
                />
              )}
            </form.AppField>
            <form.AppField name="due">
              {(field) => <field.DatePicker label="سررسید" />}
            </form.AppField>
            <form.AppField name="gift">
              {(field) => <field.Checkbox label="هدیه" />}
            </form.AppField>
            <form.AppField name="note">
              {(field) => <field.Textarea label="توضیح" />}
            </form.AppField>
            <form.AppField name="secretNote">
              {(field) => (
                <field.Textarea label="یادداشت داخلی" agent="hidden" />
              )}
            </form.AppField>
            <output data-testid="values">
              <form.Subscribe selector={(state) => state.values}>
                {(values) => JSON.stringify(values)}
              </form.Subscribe>
            </output>
            <FormActions>
              <form.SubmitButton />
            </FormActions>
          </Form>
        </PageLayout>
      )
    },
  })
  const settings = createRoute({
    getParentRoute: () => app,
    path: 'settings',
    staticData: { title: 'تنظیمات', menu: { order: 3 } },
    component: function Settings() {
      const save = useMutation({
        mutationFn: (what: string) => write(what),
      })
      return (
        <PageLayout>
          <Switch
            aria-label="پیامک"
            onCheckedChange={() => save.mutate('switch')}
          />
          <Button onClick={() => save.mutate('plain')}>همگام‌سازی</Button>
          <ConfirmButton
            title="حذف حساب"
            description="حساب حذف شود؟"
            confirmLabel="بله، حذف"
            onConfirm={() => save.mutateAsync('confirm')}
          >
            حذف حساب
          </ConfirmButton>
          <section data-agent-hidden>
            <Button>دستیار</Button>
          </section>
        </PageLayout>
      )
    },
  })
  const reports = createRoute({
    getParentRoute: () => app,
    path: 'reports',
    staticData: { permission: 'reports.read' },
  })
  const sales = createRoute({
    getParentRoute: () => reports,
    path: 'sales',
    // It has no permission of its own: its parent's denies it.
    staticData: { title: 'فروش', menu: { order: 4 } },
    component: () => <PageLayout>فروش</PageLayout>,
  })
  const router = createRouter({
    routeTree: root.addChildren([
      app.addChildren([orders, create, settings, reports.addChildren([sales])]),
    ]),
    history: createMemoryHistory({ initialEntries: [url] }),
    context: {
      queryClient,
      auth: { isAuthenticated: () => true, can: () => false, loginPath: '/' },
    },
  })
  const agent = createPanelAgent({ router })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  const run = async (name: string, args: unknown = {}) =>
    (await agent.tools.find((tool) => tool.name === name)!.run(args)) as Record<
      string,
      any
    >
  const set = (fields: Record<string, string>) =>
    run('set_fields', {
      fields: Object.entries(fields).map(([field, value]) => ({
        field,
        value,
      })),
    })
  return { agent, router, run, set }
}

const values = () =>
  JSON.parse(screen.getByTestId('values').textContent!) as z.input<
    typeof formSchema
  >
const names = (list: { name: string }[] | undefined) =>
  list?.map(({ name }) => name)

// As in a browser: inside `act`, React would hold every change back until the tool has answered.
const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
beforeEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = false
  write.mockReset().mockResolvedValue()
  opened.mockReset()
})
afterEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = true
})

describe('createPanelAgent', () => {
  describe('a list', () => {
    it('reads the table as it is shown, and its filters with their choices', async () => {
      const { run } = setup('/orders', { fetchDelay: 60 })
      const page = await run('read_page')
      expect(page).toMatchObject({ title: 'سفارش‌ها', path: '/orders' })
      const [list] = page.lists
      expect(list.columns).toEqual(['کد', 'مشتری', 'وضعیت', 'مبلغ', 'تاریخ'])
      expect(list.rows).toHaveLength(20)
      expect(list.rows[0][0]).toBe('ORD-1044')
      expect(list.total).toBe(45)
      expect(list.firstRowButtons).toEqual(['یادداشت', 'حذف'])
      expect(names(list.controls)).toEqual([
        'جستجو',
        'وضعیت',
        'شهر',
        'تاریخ ثبت',
        'sort',
        'page',
      ])
      expect(list.controls[1].choices).toEqual(['در انتظار', 'پرداخت‌شده'])
      // Nothing twice: the filter bar's own controls are the list's.
      expect(page.controls).toBeUndefined()
      expect(page.pages).toEqual([
        { title: 'سفارش‌ها', path: '/orders' },
        { title: 'سفارش جدید', path: '/create' },
        { title: 'تنظیمات', path: '/settings' },
      ])
    })

    it('sets filters and sort, and answers with the new rows, not the old ones', async () => {
      const { run, set, router, agent } = setup('/orders', { fetchDelay: 120 })
      await run('read_page')
      const { results, page } = await set({
        وضعیت: 'پرداخت‌شده',
        شهر: 'تهران\nشیراز',
        'تاریخ ثبت': '2026-01-01\n2026-01-31',
        sort: 'total ascending',
      })
      expect(results).toEqual([
        'وضعیت: set',
        'شهر: set',
        'تاریخ ثبت: set',
        'sort: set',
      ])
      expect(router.state.location.search).toMatchObject({
        status: 'paid',
        tags: ['teh', 'shz'],
        date: '2026-01-01~2026-01-31',
        sort: 'total',
      })
      expect(page.loading).toBeUndefined()
      expect(page.lists[0].total).toBe(22)
      expect(page.lists[0].rows[0][0]).toBe('ORD-1001')
      expect(agent.changes().map(({ label }) => label)).toEqual([
        'وضعیت',
        'شهر',
        'تاریخ ثبت',
        'sort',
      ])

      expect(await agent.undo()).toEqual([])
      expect(router.state.location.search).not.toHaveProperty('status')
      expect(router.state.location.search).not.toHaveProperty('tags')
      expect(agent.changes()).toEqual([])
    })

    it('goes to a page, and says what a filter takes', async () => {
      const { run, set, router } = setup('/orders')
      await run('read_page')
      const { results } = await set({
        page: '3',
        وضعیت: 'لغوشده',
        'تاریخ ثبت': '1405/10/01',
      })
      expect(results[0]).toBe('page: set')
      expect(results[1]).toContain('در انتظار, پرداخت‌شده')
      expect(results[2]).toContain('ISO dates')
      expect(router.state.location.search).toMatchObject({ page: 3 })
    })

    it("presses a row's button, and leaves a destructive one to the person", async () => {
      const { run } = setup('/orders')
      await run('read_page')
      const { error: none } = await run('press', {
        button: 'یادداشت',
        row: 'ORD-1040',
      })
      expect(none).toBeUndefined()
      expect(opened).toHaveBeenCalledExactlyOnceWith('ORD-1040')
      const { error } = await run('press', { button: 'حذف', row: 'ORD-1040' })
      expect(error).toContain('Needs a person')
      expect(write).not.toHaveBeenCalled()
    })
  })

  describe('a form', () => {
    it('fills every kind of field by its label, and saves nothing', async () => {
      const { set, run } = setup('/create')
      await run('read_page')
      const { results } = await set({
        مشتری: 'مریم',
        'کد ملی': '0098765432',
        مبلغ: '1250000',
        شهر: 'شیراز',
        پیک: 'پیک جنوب',
        سررسید: '2026-12-27',
        هدیه: 'true',
        توضیح: 'خط یک\nخط دو',
      })
      expect(results.filter((line: string) => !line.endsWith(': set'))).toEqual(
        [],
      )
      expect(values()).toMatchObject({
        customer: 'مریم',
        nationalId: '0098765432',
        amount: 1_250_000,
        city: 'shz',
        courier: 'p2',
        due: '2026-12-27',
        gift: true,
        note: 'خط یک\nخط دو',
      })
      const { error } = await run('press', { button: 'ذخیره' })
      expect(error).toContain('Needs a person')
      expect(write).not.toHaveBeenCalled()

      await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
      await waitFor(() => expect(write).toHaveBeenCalledWith('create'))
    })

    it('never tells a private value: not in a read, a result or an error', async () => {
      const { set, run } = setup('/create')
      const told: unknown[] = [await run('read_page')]
      told.push(await run('find', { text: 'کد ملی' }))
      told.push(await set({ سررسید: '2026-13-45', شهر: 'قم', مبلغ: 'x' }))
      told.push(await run('press', { button: 'ناموجود' }))
      const text = JSON.stringify(told)
      for (const secret of [
        '0012345678',
        '5000',
        '۵٬۰۰۰',
        '2026-12-01',
        '۱۰ آذر',
        'محرمانه',
        'یادداشت داخلی',
      ])
        expect(text).not.toContain(secret)
      const [page] = told as Record<string, any>[]
      expect(page!.controls).toContainEqual(
        expect.objectContaining({ name: 'کد ملی', value: 'filled, private' }),
      )
      expect(page!.controls).toContainEqual(
        expect.objectContaining({ name: 'مشتری', value: 'علی' }),
      )
      const { error } = await run('press', { button: 'یادداشت داخلی' })
      expect(error).toContain('No button')
    })

    it('says when what it filled in is invalid', async () => {
      const { set } = setup('/create')
      await screen.findByLabelText('کد ملی')
      const { page } = await set({ 'کد ملی': 'abc' })
      expect(page.controls).toContainEqual(
        expect.objectContaining({ name: 'کد ملی', invalid: true }),
      )
    })

    it('undoes exactly what it changed, and leaves what a person changed after it', async () => {
      const { set, agent } = setup('/create')
      await screen.findByLabelText('کد ملی')
      const before = values()
      await set({
        'کد ملی': '1',
        مبلغ: '9',
        شهر: 'تهران',
        سررسید: '2026-12-27',
        هدیه: 'true',
        توضیح: 'از دستیار',
      })
      await set({ مبلغ: '10' })
      expect(agent.changes()).toHaveLength(6)
      const note = screen.getByLabelText('توضیح')
      await userEvent.clear(note)
      await userEvent.type(note, 'از من')
      expect(await agent.undo()).toEqual(['توضیح'])
      expect(values()).toEqual({ ...before, note: 'از من' })
    })
  })

  describe('what saves by itself', () => {
    it('starts no mutation from a switch or an unmarked button, and a person still can', async () => {
      const { set, run } = setup('/settings')
      await run('read_page')
      const { results } = await set({ پیامک: 'true' })
      expect(results[0]).toContain('saves right away')
      const { error } = await run('press', { button: 'همگام‌سازی' })
      expect(error).toContain('saves right away')
      expect(write).not.toHaveBeenCalled()
      await userEvent.click(screen.getByRole('button', { name: 'همگام‌سازی' }))
      await waitFor(() => expect(write).toHaveBeenCalledWith('plain'))
    })

    it('opens a confirm dialog, and only a person answers it', async () => {
      const { run } = setup('/settings')
      await run('read_page')
      const { page } = await run('press', { button: 'حذف حساب' })
      expect(page.dialog).toMatchObject({ name: 'حذف حساب' })
      expect(page.pages).toBeUndefined()
      expect(names(page.buttons)).toEqual(['انصراف', 'بله، حذف'])
      const { error } = await run('press', { button: 'بله، حذف' })
      expect(error).toContain('Needs a person')
      expect(write).not.toHaveBeenCalled()
      await userEvent.click(screen.getByRole('button', { name: 'بله، حذف' }))
      await waitFor(() => expect(write).toHaveBeenCalledWith('confirm'))
    })

    it('does not see the assistant itself', async () => {
      const { run } = setup('/settings')
      expect(JSON.stringify(await run('read_page'))).not.toContain('دستیار')
    })
  })

  describe('pages', () => {
    it('opens one of the menu, and forgets the page before it', async () => {
      const { run, set, agent } = setup('/settings')
      await run('open_page', { page: 'سفارش جدید' })
      await set({ مشتری: 'مریم' })
      expect(agent.changes()).toHaveLength(1)
      agent.keep()
      expect(agent.changes()).toEqual([])
    })

    it('does not open one the parent route denies', async () => {
      const { run, router } = setup('/settings')
      for (const page of ['فروش', '/reports/sales', 'https://example.com']) {
        const { error } = await run('open_page', { page })
        expect(error).toContain('سفارش‌ها (/orders)')
      }
      expect(router.state.location.pathname).toBe('/settings')
    })

    it('stops at unsaved changes and lets the person decide', async () => {
      const { run, set, router } = setup('/create')
      await run('read_page')
      await set({ توضیح: 'x' })
      const { error, page } = await run('open_page', { page: '/orders' })
      expect(error).toContain('unsaved changes')
      expect(page.dialog).toBeTruthy()
      expect(router.state.location.pathname).toBe('/create')
      const leave = page.buttons.find((one: any) => one.needsPerson)
      expect((await run('press', { button: leave.name })).error).toContain(
        'Needs a person',
      )
      await userEvent.click(screen.getByRole('button', { name: leave.name }))
      await waitFor(() =>
        expect(router.state.location.pathname).toBe('/orders'),
      )
      const { controls } = await run('read_page')
      expect(names(controls) ?? []).not.toContain('توضیح')
    })
  })

  it('has tools a strict host takes: bounded, no unions, no $ref', () => {
    const { agent } = setup('/settings')
    /** What a strict host would refuse, as paths. */
    const problems = (schema: any, path: string): string[] => [
      ...(typeof schema.type === 'string' ? [] : [`${path}: no single type`]),
      ...('$ref' in schema ? [`${path}: $ref`] : []),
      ...(schema.type === 'string' && !(schema.maxLength > 0)
        ? [`${path}: no maxLength`]
        : []),
      ...(schema.type === 'array' && !(schema.maxItems > 0)
        ? [`${path}: no maxItems`]
        : []),
      ...(schema.type === 'object' && schema.additionalProperties !== false
        ? [`${path}: additionalProperties`]
        : []),
      ...(schema.type === 'array' ? problems(schema.items, `${path}[]`) : []),
      ...Object.entries(schema.properties ?? {}).flatMap(([key, value]) =>
        problems(value, `${path}.${key}`),
      ),
    ]
    expect(
      agent.tools.flatMap(({ name, parameters }) => problems(parameters, name)),
    ).toEqual([])
  })

  it('takes the names models send when a host hides the parameters, and names the right one', async () => {
    const { run, router } = setup('/settings')
    expect(await run('open_page', { path: '/orders/' })).toMatchObject({
      opened: '/orders',
    })
    expect(await run('press', {})).toEqual({
      error: 'Send its ref or name as `button`.',
    })
    const { error } = await run('open_page', {})
    expect(error).toContain('Send its path or title as `page`.')
    await run('open_page', { title: 'سفارش جدید' })
    expect(router.state.location.pathname).toBe('/create')
    for (const fields of [
      { مشتری: 'مریم', مبلغ: 20 },
      [
        { name: 'مشتری', value: 'مریم' },
        { ref: 'مبلغ', value: 20 },
      ],
    ])
      expect(await run('set_fields', { fields })).toMatchObject({
        results: ['مشتری: set', 'مبلغ: set'],
      })
  })

  it('answers wrong arguments instead of throwing, and stops when cancelled', async () => {
    const { run, agent } = setup('/settings')
    for (const [name, args] of [
      ['set_fields', null],
      ['set_fields', { fields: [{}] }],
      ['set_fields', { fields: 'x' }],
      ['press', {}],
      ['find', {}],
      ['open_page', { page: 5 }],
    ] as const)
      expect(await run(name, args)).toBeTypeOf('object')
    const abort = new AbortController()
    abort.abort()
    const press = agent.tools.find(({ name }) => name === 'press')!
    expect(
      await press.run({ button: 'همگام‌سازی' }, { signal: abort.signal }),
    ).toEqual({ error: 'Cancelled.' })
  })
})
