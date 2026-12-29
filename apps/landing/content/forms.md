# Forms and dialogs

`@bonyad/ravand/form` binds every `@bonyad/ui` input to TanStack Form (`useAppForm`), and `@bonyad/ravand/dialog` provides imperative modals, confirmations and responsive form dialogs.

Pages and forms stay strictly separate: write a form component once and render it either inside a [`PageLayout`](/docs/panel) route or inside a `FormDialog`.

## Define schema and form defaults

Keep the Zod validation schema, form value type, empty defaults and server-to-form mapper together in `schemas.ts`:

```ts
// src/modules/Orders/schemas.ts
import * as z from 'zod'
import { ORDER_STATUSES } from './constants'
import type { Order } from './types'

const orderItemSchema = z.object({
  name: z.string().min(1, 'نام کالا را وارد کنید'),
  qty: z.number('تعداد را وارد کنید').int().positive('تعداد باید مثبت باشد'),
})

export const orderFormSchema = z
  .object({
    code: z.string().regex(/^ORD-\d{4}$/, 'قالب کد: ORD-1234'),
    customer: z.string().min(3, 'نام مشتری حداقل ۳ حرف است'),
    status: z.enum(ORDER_STATUSES),
    total: z
      .number({ error: 'مبلغ را وارد کنید' })
      .positive('مبلغ باید مثبت باشد'),
    createdAt: z.string().min(1, 'تاریخ ثبت را انتخاب کنید'),
    items: z.array(orderItemSchema).min(1, 'حداقل یک قلم اضافه کنید'),
    note: z.string(),
  })
  .refine((order) => order.status !== 'cancelled' || !!order.note?.trim(), {
    path: ['note'],
    message: 'دلیل لغو را بنویسید',
  })

export type OrderFormValues = Omit<
  z.input<typeof orderFormSchema>,
  'total' | 'items'
> & {
  total: number | undefined
  items: { name: string; qty: number | undefined }[]
}

export const emptyOrderItem: OrderFormValues['items'][number] = {
  name: '',
  qty: 1,
}

export const emptyOrderForm: OrderFormValues = {
  code: '',
  customer: '',
  status: 'pending',
  total: undefined,
  createdAt: '',
  items: [emptyOrderItem],
  note: '',
}

export const toOrderFormValues = ({
  id: _id,
  ...order
}: Order): OrderFormValues => order
```

Notice that `MoneyInput` and `NumberInput` store `number | undefined` (`undefined` when empty), so the form state allows empty numeric fields before validation while `orderFormSchema.parse(value)` produces strictly typed numbers on submit.

## Build a reusable form component

Use `useAppForm`, `<Form form={form}>`, `<form.AppField>`, `<FormActions>` and `<form.SubmitButton />` from `@bonyad/ravand/form`. Never wire `@bonyad/ui` inputs to TanStack Form by hand.

```tsx
// src/modules/Orders/components/OrderForm/OrderForm.tsx
import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { saveOrder } from '../../api'
import { ORDER_STATUS_LABELS } from '../../constants'
import {
  emptyOrderForm,
  orderFormSchema,
  toOrderFormValues,
} from '../../schemas'
import type { Order } from '../../types'
import { OrderItems } from './OrderItems'

interface OrderFormProps {
  order?: Order
  onSuccess: () => void
  onCancel?: () => void
}

export function OrderForm({ order, onSuccess, onCancel }: OrderFormProps) {
  const save = useMutation(saveOrder(order?.id))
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
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <form.AppField name="code">
          {(field) => <field.Input label="کد سفارش" dir="ltr" />}
        </form.AppField>
        <form.AppField name="customer">
          {(field) => <field.Input label="مشتری" />}
        </form.AppField>
        <form.AppField
          name="status"
          listeners={{
            onChange: ({ value }) => {
              if (value !== 'cancelled') form.setFieldValue('note', '')
            },
          }}
        >
          {(field) => (
            <field.Select label="وضعیت" options={ORDER_STATUS_LABELS} />
          )}
        </form.AppField>
        <form.AppField name="total">
          {(field) => <field.MoneyInput label="مبلغ" />}
        </form.AppField>
        <form.AppField name="createdAt">
          {(field) => <field.DatePicker label="تاریخ ثبت" />}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values.status}>
          {(status) =>
            status === 'cancelled' && (
              <div className="md:col-span-2">
                <form.AppField name="note">
                  {(field) => <field.Textarea label="دلیل لغو" />}
                </form.AppField>
              </div>
            )
          }
        </form.Subscribe>
      </FieldGroup>

      <OrderItems form={form} />

      <FormActions>
        <form.SubmitButton />
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            انصراف
          </Button>
        )}
      </FormActions>
    </Form>
  )
}
```

How the pieces behave together:

- **Required indicators**: fields inspect the Zod schema (`validators.onChange`, else `onSubmit`) and mark required labels automatically (pass `required` explicitly to override, such as on a required `Checkbox`).
- **Validation display**: errors appear after a field is touched or the form is submitted.
- **Unsaved changes**: `useLeaveGuard(form)` opens a confirmation `AlertDialog` on router navigation and triggers the browser's `beforeunload` prompt while the form is dirty (inactive during submit and after a successful submit).
- **Dependent fields**: use TanStack Form's `listeners` to clear dependent values and `form.Subscribe` to conditionally show fields.
- **Submit button**: `form.SubmitButton` shows a spinner and `aria-busy` while submitting and stays bound to its enclosing `<Form>` by form ID, even when `FormActions` portals it into a dialog footer.

## Available form fields

Every field renders shadcn's `Field` markup (`FieldLabel`, control, `FieldDescription`, `FieldError`), accepts `label`, `description` and `required`, and forwards remaining props to its `@bonyad/ui` component:

| Field                    | `@bonyad/ui` component         | Stored value                          | Notable extra props                                      |
| ------------------------ | ------------------------------ | ------------------------------------- | -------------------------------------------------------- |
| `field.Input`            | `@bonyad/ui/input`             | `string`                              | All `Input` props                                        |
| `field.Textarea`         | `@bonyad/ui/textarea`          | `string`                              | All `Textarea` props                                     |
| `field.PasswordInput`    | `@bonyad/ui/password-input`    | `string`                              | All `PasswordInput` props                                |
| `field.NumberInput`      | `@bonyad/ui/number-input`      | `number \| undefined`                 | `grouping`, `decimal`, `min`, `max`, `step`              |
| `field.MoneyInput`       | `@bonyad/ui/money-input`       | `number \| undefined`                 | `currency`, `unit`, `min`, `max`, `step`                 |
| `field.Select`           | `@bonyad/ui/select`            | `string \| undefined`                 | `options`, `placeholder`, `disabled`                     |
| `field.NativeSelect`     | `@bonyad/ui/native-select`     | `string \| undefined`                 | `options`, `placeholder`                                 |
| `field.Combobox`         | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`     | `options`, `multiple`, `placeholder`, `disabled`         |
| `field.AsyncCombobox`    | `@bonyad/ui/combobox`          | `string \| undefined`                 | `query`, `getLabel`, `getValue`, `initialLabel`          |
| `field.Autocomplete`     | `@bonyad/ui/autocomplete`      | `string` (any text, not only a match) | `items`, `filter`, `status`                              |
| `field.TokenInput`       | `@bonyad/ui/token-input`       | `string[]`                            | `isInvalid`, all `TokenInput` props                      |
| `field.Listbox`          | `@bonyad/ui/listbox`           | `string \| string[] \| undefined`     | `options`, `multiple`, `disabled`                        |
| `field.Checkbox`         | `@bonyad/ui/checkbox`          | `boolean`                             | Pass `required` for consent boxes                        |
| `field.RadioGroup`       | `@bonyad/ui/radio-group`       | `string \| undefined`                 | `options`, `disabled`, `orientation`                     |
| `field.Rating`           | `@bonyad/ui/rating`            | `number \| null`                      | All `Rating` props                                       |
| `field.SegmentedControl` | `@bonyad/ui/segmented-control` | `string \| undefined`                 | `options`, all `SegmentedControl` props                  |
| `field.Switch`           | `@bonyad/ui/switch`            | `boolean`                             | All `Switch` props                                       |
| `field.Slider`           | `@bonyad/ui/slider`            | `number`                              | `min`, `max`, `step`, `disabled`, `format`               |
| `field.DatePicker`       | `@bonyad/ui/date-picker`       | `string` (ISO `"yyyy-MM-dd"` or `''`) | Locale calendar (Jalali in `fa-IR`, Gregorian otherwise) |
| `field.DateRangePicker`  | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`          | Locale range (Jalali in `fa-IR`, Gregorian otherwise)    |
| `field.DateInput`        | `@bonyad/ui/date-input`        | `string` (ISO `"yyyy-MM-dd"` or `''`) | Typed part by part; `min`, `max`                         |
| `field.TimeInput`        | `@bonyad/ui/time-input`        | `string` (`"HH:mm"` or `''`)          | 12/24-hour by locale; `min`, `max`                       |
| `field.ColorPicker`      | `@bonyad/ui/color-picker`      | `string` (hex `"#0ea5e9"`)            | All `ColorPicker` props                                  |
| `field.InputOTP`         | `@bonyad/ui/input-otp`         | `string` (Latin digits)               | `length`, `autoFocus`, `onComplete`, `disabled`          |
| `field.FileDropzone`     | `@bonyad/ui/file-dropzone`     | `File[]`                              | `dropTitle`, `accept`, `multiple`                        |

For `Select`, `NativeSelect`, `Combobox`, `Listbox`, `RadioGroup` and `SegmentedControl`, `options` accepts either a `Record<string, string>` mapping values to labels or an array of `{ value, label, disabled? }` items. Use the array form for numeric IDs (JavaScript sorts numeric object keys) or when disabling individual options.

### Server-searched options (`AsyncCombobox`)

Use `field.AsyncCombobox` when options come from a search endpoint. Typing is debounced by 300 ms and previous options stay visible while fetching:

```tsx
<form.AppField name="customerId">
  {(field) => (
    <field.AsyncCombobox
      label="مشتری"
      query={customersQuery}
      getLabel={(customer) => customer.name}
      getValue={(customer) => customer.id}
      initialLabel={order?.customerName}
    />
  )}
</form.AppField>
```

Pass `initialLabel` on edit forms so the existing ID displays its label before the user types a search. See the [Form fields reference](/docs/ravand/fields) for full props.

## Array fields and split sub-forms

Split repeating sections out with `withForm` and TanStack Form's `mode="array"`:

```tsx
// src/modules/Orders/components/OrderForm/OrderItems.tsx
import { FieldRow, withForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldLegend, FieldSet } from '@bonyad/ui/field'
import { IconPlus, IconTrash } from '@tabler/icons-react'
import { emptyOrderForm, emptyOrderItem } from '../../schemas'

export const OrderItems = withForm({
  defaultValues: emptyOrderForm,
  render: function Render({ form }) {
    return (
      <form.AppField name="items" mode="array">
        {(items) => (
          <FieldSet>
            <FieldLegend>اقلام</FieldLegend>
            {items.state.value.map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 md:flex-row md:items-start"
              >
                <div className="min-w-0 md:flex-1">
                  <form.AppField name={`items[${i}].name`}>
                    {(field) => <field.Input label="کالا" />}
                  </form.AppField>
                </div>
                <FieldRow className="md:basis-1/3">
                  <div className="min-w-0 flex-1">
                    <form.AppField name={`items[${i}].qty`}>
                      {(field) => <field.NumberInput label="تعداد" min={1} />}
                    </form.AppField>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`حذف ردیف ${i + 1}`}
                    disabled={items.state.value.length === 1}
                    onClick={() => items.removeValue(i)}
                  >
                    <IconTrash />
                  </Button>
                </FieldRow>
              </div>
            ))}
            <div>
              <Button
                type="button"
                variant="outline"
                onClick={() => items.pushValue(emptyOrderItem)}
              >
                <IconPlus data-icon="inline-start" />
                افزودن قلم
              </Button>
            </div>
          </FieldSet>
        )}
      </form.AppField>
    )
  },
})
```

## Server errors and mutation feedback

Do not wrap `save.mutateAsync(...)` in a `try/catch` or call `toast.success` inside `onSubmit`:

1. On success, `createQueryClient` reads the mutation's `meta.successMessage` and `meta.invalidates` to toast and refresh queries.
2. On failure, `<Form>` catches the rejected promise, calls `markErrorHandled(error)` (preventing a duplicate toast from `createQueryClient`), and passes the error to your `ErrorsAdapter`:
   - If `errors.toFieldErrors(error)` returns a map (for example `{ 'items[0].qty': 'موجودی کافی نیست' }`), each message lands directly on its matching field and clears when edited.
   - Otherwise, `errors.toMessage(error)` renders inside a destructive `Alert` at the top of the form.

## Custom form fields

Build project-specific fields with `useFieldProps()` and `@bonyad/ui/field`, then register them once with `ravandForm.extendForm`:

```tsx
// src/modules/Panel/fields/MobileInput.tsx
import { useFieldProps } from '@bonyad/ravand/form'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { toLatinDigits } from '@bonyad/ui/lib/locale'

export function MobileInput({ label }: { label: string }) {
  const field = useFieldProps<string>({ label })
  return (
    <Field data-invalid={field.invalid}>
      <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
      <Input
        id={field.id}
        name={field.name}
        dir="ltr"
        inputMode="tel"
        value={field.value ?? ''}
        onChange={(e) => field.onChange(toLatinDigits(e.target.value))}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
      />
      {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
    </Field>
  )
}
```

```ts
// src/modules/Panel/form.ts
import { ravandForm } from '@bonyad/ravand/form'
import { MobileInput } from './fields/MobileInput'

export const { useAppForm, withForm, withFieldGroup } = ravandForm.extendForm({
  fieldComponents: { MobileInput },
})
```

## Reuse a form on a page and in a dialog

Because `OrderForm` only renders the form itself, a route page wraps it in `PageLayout` while a modal wraps the exact same component in `FormDialog`:

```tsx
// src/modules/Orders/modules/Create/Page.tsx
import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'
import { OrderForm } from '../../components/OrderForm'

export function OrderCreatePage() {
  const navigate = useNavigate()
  const backToList = () => navigate({ to: '/orders' })

  return (
    <PageLayout>
      <OrderForm onSuccess={backToList} onCancel={backToList} />
    </PageLayout>
  )
}
```

```tsx
// src/modules/Orders/components/CreateOrderDialog/CreateOrderDialog.tsx
import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'
import { OrderForm } from '../OrderForm'

export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="ثبت سریع سفارش" className="sm:max-w-2xl">
      <OrderForm onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})
```

Open it from any button or event handler with `showModal`:

```tsx
import { showModal } from '@bonyad/ravand/dialog'
import { Button } from '@bonyad/ui/button'

;<Button variant="outline" onClick={() => void showModal(CreateOrderDialog)}>
  ثبت سریع
</Button>
```

`FormDialog` renders a `@bonyad/ui/dialog` on desktop and a `@bonyad/ui/drawer` on mobile. It automatically adds a cancel button in the footer and portals `<FormActions>` into that footer, so omit `onCancel` when rendering a form inside `FormDialog`. Every `showModal` call mounts a fresh form instance after the previous close animation completes.

See the [form recipe](/docs/recipes/form) for the complete page and dialog files.

## Confirmations and custom modals

### `ConfirmButton`

Use `ConfirmButton` when a button must ask for confirmation before running an async action. It renders a shadcn `AlertDialog`, disables dismissal while `onConfirm` is pending, shows a spinner, displays errors inside the dialog (marking them handled so `createQueryClient` does not toast twice), and closes on success:

```tsx
import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useMutation } from '@tanstack/react-query'
import { removeOrder } from '../../api'

const remove = useMutation(removeOrder())

<ConfirmButton
  variant="destructive"
  title="حذف سفارش"
  description={`سفارش ${order.code} حذف شود؟`}
  confirmLabel="حذف"
  confirmVariant="destructive"
  onConfirm={() => remove.mutateAsync(order.id)}
>
  حذف
</ConfirmButton>
```

Pass `details` to render extra content (such as a list of selected items in a bulk delete) under the description.

### `showConfirm`

To ask a yes/no question from imperative code (such as a navigation guard or custom handler), await `showConfirm(...)`:

```ts
import { showConfirm } from '@bonyad/ravand/dialog'

const confirmed = await showConfirm({
  title: 'خروج بدون ذخیره؟',
  description: 'تغییرات ذخیره نشده‌اند.',
  confirmLabel: 'خروج',
  cancelLabel: 'ماندن',
  confirmVariant: 'destructive',
})

if (confirmed) navigate({ to: '/orders' })
```

### Custom modals with `modalDialogProps`

For any custom shadcn `Dialog`, `AlertDialog`, `Sheet` or `Drawer` opened via `showModal(Modal, props)`, spread `modalDialogProps(useModal())`. It wires `open`, `onOpenChange` (`modal.hide()`), and `onOpenChangeComplete` (`modal.remove()`):

```tsx
import { createModal, modalDialogProps, useModal } from '@bonyad/ravand/dialog'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@bonyad/ui/sheet'

export const OrderSheet = createModal(({ id }: { id: string }) => {
  const modal = useModal()
  return (
    <Sheet {...modalDialogProps(modal)}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>جزئیات سفارش {id}</SheetTitle>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
})
```

Call `modal.resolve(value)` before `modal.hide()` when the caller needs a return value from `await showModal(MyModal, props)`. See the [Form reference](/docs/ravand/form) and [Dialog reference](/docs/ravand/dialog) for full signatures.
