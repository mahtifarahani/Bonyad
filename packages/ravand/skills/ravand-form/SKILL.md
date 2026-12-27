---
name: ravand-form
description: >-
  Build Ravand forms: useAppForm with a zod schema, form.AppField with field.<Input> for every
  @bonyad/ui input (Input, Select, Combobox, AsyncCombobox, DatePicker, MoneyInput, FileDropzone…),
  Form/FormActions/SubmitButton, dependent fields, arrays, server field errors through the
  ErrorsAdapter, useLeaveGuard, and custom fields with useFieldProps + extendForm. Use for create,
  edit and filter forms.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '1.x'
requires:
  - ravand-routes
  - '@bonyad/ui#ui-components'
sources:
  - bonyad:apps/demo/src/modules/Orders/components/OrderForm
  - bonyad:apps/demo/src/modules/Orders/schemas.ts
---

# Forms

Recipe with the full files: `form` (`ravand_get_recipe({ slug: "form" })`).

## Schema and defaults (schemas.ts)

```ts
export const orderFormSchema = z.object({
  code: z.string().regex(/^ORD-\d{4}$/, 'قالب کد: ORD-1234'),
  customer: z.string().min(3, 'نام مشتری حداقل ۳ حرف است'),
  status: z.enum(ORDER_STATUSES),
  total: z.number({ error: 'مبلغ را وارد کنید' }).positive(),
  createdAt: z.string().min(1, 'تاریخ ثبت را انتخاب کنید'),
})
export type OrderFormValues = Omit<z.input<typeof orderFormSchema>, 'total'> & {
  total: number | undefined
}
export const emptyOrderForm: OrderFormValues = {
  code: '',
  customer: '',
  status: 'pending',
  total: undefined,
  createdAt: '',
}
```

**Starts empty, required on submit** has one way per kind of value:

| Field                                      | Schema                              | Empty value |
| ------------------------------------------ | ----------------------------------- | ----------- |
| text, date, a picked id (select, combobox) | `z.string({ error }).min(1, error)` | `''`        |
| number, money                              | `z.number({ error })`               | `undefined` |
| select over an enum                        | `z.enum(PLANS, { error })`          | `undefined` |

So only `Omit` and widen **required** numbers and enums that start empty (like `total`). Keep
`.optional()` fields as `z.input<typeof schema>` gives them (`credit?: number | undefined`) — turning
an optional Zod key into a required `credit: number | undefined` fails `validators: { onChange }`.

## The form component (only the form)

```tsx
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
        <form.AppField name="status">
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
      </FieldGroup>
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

The same component works on a page (`<PageLayout width="narrow"><OrderForm … /></PageLayout>`) and in
`FormDialog`. A form longer than the screen takes `width="wide"` and `<FormActions sticky>` (solid
`bg-card` bar with bottom mask; ignored inside `FormDialog`).

## Fields

`Input`, `Textarea`, `PasswordInput`, `NumberInput`, `MoneyInput`, `Select`, `NativeSelect`,
`Combobox`, `AsyncCombobox`, `Autocomplete`, `TokenInput`, `Listbox`, `Checkbox`, `RadioGroup`,
`Rating`, `SegmentedControl`, `Switch`, `Slider`, `DatePicker`, `DateRangePicker`, `DateInput`,
`TimeInput`, `ColorPicker`, `InputOTP`, `FileDropzone`. Each takes `label`, `description`, `required`
(read from the schema by default) plus its `@bonyad/ui` component's props. `options` is a
value → label record, or a list of `{ value, label, disabled }`: use the list for numeric ids (a
record sorts them) and for one disabled option.

## Patterns

- **Dependent field:** `listeners={{ onChange: ({ value }) => form.setFieldValue('note', '') }}` and
  `<form.Subscribe selector={(s) => s.values.status}>` to show a field conditionally.
- **Arrays:** `<form.AppField name="items" mode="array">` + `field.pushValue(...)`, then
  `form.AppField name={`items[${i}].qty`}`.
  `i` is a number, so the name needs no cast (`as never`).
- **Create and edit with different rules:** one function, `createSchema(isEdit)`, whose field differs
  (`password: isEdit ? z.string() : z.string().min(8, …)`). `isEdit ? editSchema : createSchema` doesn't
  type when a key is missing or optional in one of them. Fields that edit doesn't have: two forms.
- **Steps:** recipe `stepped-form`. One form and schema; «next» validates its own fields only.
- **Server errors:** throw from `mutationFn`; the app's `errors.toFieldErrors` maps them onto fields
  and other errors show above the form. No try/catch in the form. The first invalid field gets the
  focus by itself. A mutation outside a form toasts its error, field errors included;
  `meta: { errorMessage: false }` turns that off when your own UI always shows it.
- **Mutations:** `mutationOptions({ mutationFn, meta: { successMessage: 'ذخیره شد.', invalidates: [keys.all] } })`.
- **Custom field:** build it with `useFieldProps()` inside `<FieldFrame field={field}>`, then
  `export const { useAppForm } = ravandForm.extendForm({ fieldComponents: { MobileInput } })` in
  `src/modules/Panel/form.ts`.

## Mistakes

- Wiring `@bonyad/ui` inputs to TanStack Form by hand (`value={field.state.value}`…): use `field.X`.
- `useForm` from `@tanstack/react-form`: use `useAppForm` from `@bonyad/ravand/form`.
- Toasting in `onSubmit`: the mutation `meta.successMessage` does it.
