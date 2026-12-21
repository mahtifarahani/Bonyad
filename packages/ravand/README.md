# @bonyad/ravand

[Website](https://bonyad-landing.vercel.app) · [GitHub](https://github.com/mahtifarahani/Bonyad)

Admin panels on TanStack Router, Query, Table and Form, rendered with `@bonyad/ui` (shadcn). Ravand
pre-fills TanStack's own factories and never hides them: if you know TanStack and shadcn, you know
Ravand.

| Subpath                  | What it gives                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@bonyad/ravand/app`     | `RavandProvider` (RTL, tooltips, modals, sonner), `createQueryClient` (panel defaults, mutation `meta` toasts), the errors adapter                |
| `@bonyad/ravand/router`  | typed route `staticData` (title, icon, permission, menu), `guard()`, `useCan`, `useMenu`, default pending/error/not-found pages                   |
| `@bonyad/ravand/form`    | `useAppForm` with one field per `@bonyad/ui` input (`field.Input`, `field.Select`, `field.DatePicker`, …), `Form`, `FormActions`, `useLeaveGuard` |
| `@bonyad/ravand/dialog`  | `createModal` / `showModal` / `useModal`, `showConfirm`, `ConfirmButton`, `FormDialog`                                                            |
| `@bonyad/ravand/layouts` | `MainLayout` (shadcn sidebar from route `staticData.menu`), `MainLayoutError`, `PageLayout` (breadcrumbs), `TabLayout`                            |
| `@bonyad/ravand/table`   | `useAppTable` with shadcn's data-table parts, `tableSearch` / `useTableSearch` (filters, sort and paging in the URL), cells, `selectColumn`       |

## Setup

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';
```

```tsx
// main.tsx
z.config(z.locales.fa())
export const queryClient = createQueryClient({ errors })
export const router = createRouter({
  routeTree,
  context: { queryClient, auth },
  defaultPendingComponent: PendingPage,
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
})

// routes/__root.tsx: inside the router, so modals can use router hooks
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    <RavandProvider errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})
```

## A form

```tsx
const form = useAppForm({
  defaultValues: order ? toOrderFormValues(order) : emptyOrderForm,
  validators: { onChange: orderFormSchema },
  onSubmit: async ({ value }) => {
    await save.mutateAsync(orderFormSchema.parse(value))
    onSuccess()
  },
})
useLeaveGuard(form)

return (
  <Form form={form}>
    <FieldGroup>
      <form.AppField name="code">
        {(f) => <f.Input label="کد سفارش" dir="ltr" />}
      </form.AppField>
      <form.AppField name="total">
        {(f) => <f.MoneyInput label="مبلغ" />}
      </form.AppField>
      <form.AppField name="createdAt">
        {(f) => <f.DatePicker label="تاریخ ثبت" />}
      </form.AppField>
    </FieldGroup>
    <FormActions>
      <form.SubmitButton>ذخیره</form.SubmitButton>
    </FormActions>
  </Form>
)
```

Fields read `required` from the zod schema and show the error once a field is touched or the form
is submitted. Server errors are mapped by the app's `ErrorsAdapter`: field errors go to the
fields, and anything else becomes an `Alert` above the form.

| Field             | Renders (`@bonyad/ui`)       | Value                                                |
| ----------------- | ---------------------------- | ---------------------------------------------------- |
| `Input`           | `Input`                      | `string`                                             |
| `Textarea`        | `Textarea`                   | `string`                                             |
| `PasswordInput`   | `PasswordInput`              | `string`                                             |
| `NumberInput`     | `NumberInput`                | `number \| null`                                     |
| `MoneyInput`      | `MoneyInput`                 | `number \| undefined`                                |
| `Select`          | `Select`                     | `string \| undefined`                                |
| `NativeSelect`    | `NativeSelect`               | `string \| undefined`                                |
| `Combobox`        | `Combobox`                   | `string \| undefined`, or `string[]` with `multiple` |
| `AsyncCombobox`   | `Combobox` + a query         | the picked id, `string \| undefined`                 |
| `Checkbox`        | `Checkbox`                   | `boolean`                                            |
| `RadioGroup`      | `RadioGroup` in a `FieldSet` | `string \| undefined`                                |
| `Switch`          | `Switch`                     | `boolean`                                            |
| `Slider`          | `Slider`                     | `number`                                             |
| `DatePicker`      | `DatePicker` (Jalali)        | ISO `"yyyy-MM-dd"`, `''` when empty                  |
| `DateRangePicker` | `DateRangePicker`            | `{ from, to? }` ISO \| `undefined`                   |
| `InputOTP`        | `InputOTP`                   | `string` of Latin digits                             |
| `FileDropzone`    | `FileDropzone`               | `File[]`                                             |

App fields: build them with `useFieldProps()` (id, value, handlers, `invalid`, error, required label)
and shadcn's `Field` markup, then register them with `ravandForm.extendForm({ fieldComponents })`.

## A list

```ts
// modules/Orders/schemas.ts: the list's URL contract
export const ordersSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .array(z.enum(ORDER_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['code', 'total', 'createdAt'],
  defaultSort: '-createdAt',
})

// routes/(app)/orders/index.tsx
export const Route = createFileRoute('/(app)/orders/')({
  staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) }, // no defaults in the URL
  component: OrdersListPage,
})
```

```tsx
// modules/Orders/ListPage.tsx
const route = getRouteApi('/(app)/orders/')

export function OrdersListPage() {
  const search = route.useSearch()
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, ordersSearch),
    columns: orderColumns,
    data: orders.data?.items ?? [],
    rowCount: orders.data?.total,
  })
  return (
    <PageLayout actions={<CreateOrderButton />}>
      <table.AppTable>
        <table.DataTableToolbar />
        <table.DataTableSelectionBar>
          {(rows: Order[], clear) => (
            <BulkDeleteButton orders={rows} onDone={clear} />
          )}
        </table.DataTableSelectionBar>
        <table.DataTable query={orders} />
        <table.DataTablePagination />
      </table.AppTable>
    </PageLayout>
  )
}
```

```tsx
// columns.tsx
const col = createAppColumnHelper<Order>()
export const orderColumns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={ORDER_STATUS_LABELS}
        variants={ORDER_STATUS_VARIANTS}
      />
    ),
  }),
  col.accessor('total', {
    header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.display({
    id: 'actions',
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  }),
])
```

| Piece                                                                                          | What it does                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tableSearch`                                                                                  | The URL contract as a zod schema. Bad values fall back to defaults; `page` is 1-based; cursor lists use `cursor`                                              |
| `useTableSearch`                                                                               | Controlled `pagination` / `sorting` from the URL. Filter and sort changes go to page 1, replace history, and debounce text                                    |
| `table.DataTableToolbar`                                                                       | One control per filter, from its schema and `.meta()`, plus «پاک کردن فیلترها» and the column menu. Pass children with `bind(key)` for your own controls      |
| `table.DataTable`                                                                              | shadcn `Table` with skeleton, error + retry, empty (and "no results" with clear filters), and a refresh spinner. An `actions` column sticks to the inline end |
| `table.DataTablePagination`                                                                    | «صفحهٔ ۲ از ۷» with first/prev/next/last, or prev/next with `cursors={{ next, prev }}`; rows per page                                                          |
| `table.DataTableSelectionBar`                                                                  | Shown while rows are selected (`selectColumn()`), with your bulk actions                                                                                      |
| `header.DataTableColumnHeader`                                                                 | Sort menu, only for fields in the schema's `sort`                                                                                                             |
| `cell.TextCell`, `NumberCell`, `MoneyCell`, `DateCell`, `StatusCell`, `BooleanCell`, `LtrCell` | Persian formatting and «—» for empty values                                                                                                                   |

An in-memory table (inside a tab or dialog) is just `useAppTable({ columns, data })` +
`<table.DataTable />`.

## Layouts

- `MainLayout` is the protected layout's component, and `MainLayoutError` its `errorComponent`, so
  «دسترسی ندارید» keeps the sidebar.
- `PageLayout` shows the breadcrumb trail of the routes' `staticData.title` (from `useBreadcrumbs`),
  the title, description and actions, and sets the document title.
- `TabLayout` is the component of a parent route. It shows one tab (a link) per child route with
  `staticData.tab`, hidden without its `permission`; the child route renders below.

## Dialogs

```tsx
export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="سفارش جدید">
      <OrderForm onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})
// anywhere: showModal(CreateOrderDialog)
```

`FormDialog` is a `Dialog` on desktop and a `Drawer` on mobile. The form's `FormActions` move into
its footer. For your own modal, spread `modalDialogProps(useModal())` on any shadcn `Dialog`,
`AlertDialog`, `Sheet` or `Drawer`.
