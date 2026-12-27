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

Recipe: `form` (`dist/docs/recipes/form.md`). Field reference (most-used first): `dist/docs/fields.md`.

## Schema and defaults (schemas.ts)

```ts
export const orderFormSchema = z.object({
  code: z.string().regex(/^ORD-\d{4}$/, 'قالب کد: ORD-1234'),
  customer: z.string().min(3, 'نام مشتری حداقل ۳ حرف است'),
  status: z.enum(ORDER_STATUSES),
  total: z.number({ error: 'مبلغ را وارد کنید' }).positive(),
  note: z.string().optional(),
})
export type OrderFormValues = Omit<z.input<typeof orderFormSchema>, 'total'> & {
  total: number | undefined
}
export const emptyOrderForm: OrderFormValues = {
  code: '',
  customer: '',
  status: 'pending',
  total: undefined,
  note: '',
}
```

- **Match the API contract strictly:** only require fields the API requires. Keep optional API fields `.optional()` (allowing empty `''` / `undefined` to submit) and don't prefill defaults (like today's date) the user didn't pick unless asked.
- Only `Omit` and widen **required** fields that start empty (like `total: z.number()`). Keep `.optional()` fields as `z.input<typeof schema>` gives them.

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

- **Dialog vs page:** short forms (≤ ~5 fields, e.g. add/edit a record) go in `FormDialog` over the list — not a sparse full page. Put a form on its own page only when it is long/multi-section (`<PageLayout width="wide">`) or needs a shareable URL (`width="narrow"`).
- **`FormActions`:** always wrap `<form.SubmitButton />` in `<FormActions>` (even inside `FormDialog` — never a lone button or `<div>`, which stacks Save and Cancel). Use `<FormActions sticky>` **only** on forms taller than one screen; never on short forms.

## Fields

`Input`, `Textarea`, `Select`, `Combobox`, `AsyncCombobox`, `DatePicker`, `DateRangePicker`, `NumberInput`, `MoneyInput`, `Checkbox`, `Switch`, `RadioGroup`, `PasswordInput`, `NativeSelect`, `FileDropzone`, `TokenInput`, `Autocomplete`, `SegmentedControl`, `DateInput`, `TimeInput`, `Slider`, `Rating`, `ColorPicker`, `InputOTP`, `Listbox`. Every field takes `label`, `description`, `required` (inferred from schema) plus its `@bonyad/ui` props. `options` accepts a `Record<string, string>` or `{ value, label, disabled }[]` (use an array for numeric ids or disabled items).

## Patterns

- **Dependent field:** `listeners={{ onChange: ({ value }) => form.setFieldValue('note', '') }}` + `<form.Subscribe selector={(s) => s.values.status}>`.
- **Arrays:** `<form.AppField name="items" mode="array">` + `field.pushValue(...)`, then `name={`items[${i}].qty`}`.
- **Server errors:** throw from `mutationFn`; `errors.toFieldErrors` puts field errors on matching field names and alerts the rest, focusing the first invalid field. No try/catch or manual toast in `onSubmit`; set `meta: { successMessage, invalidates }` on `mutationOptions` (`meta: { errorMessage: false }` suppresses toasts outside a form when your own UI shows the error).
- **Custom field:** `useFieldProps()` inside `<FieldFrame field={field}>`, registered via `ravandForm.extendForm({ fieldComponents })`.

## Mistakes

- Wiring `@bonyad/ui` inputs by hand or using `useForm` from `@tanstack/react-form` → use `useAppForm` + `field.<X>`.
- Putting a short form on an empty page, adding `sticky` to a short form, or omitting `<FormActions>` inside `FormDialog`.
- Marking optional API fields as required in the Zod schema.
