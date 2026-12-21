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
  /** Edit this order; omit to create a new one. */
  order?: Order
  onSuccess: () => void
  /** Shows «انصراف» next to «ذخیره» (pages). A `FormDialog` has its own. */
  onCancel?: () => void
}

/** Create/edit order — only the form. The page or dialog around it is the caller's. */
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
            // A dependent field: the reason belongs only to cancelled orders.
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
