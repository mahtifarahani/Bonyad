import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'
import { useMemo } from 'react'

import { saveOrder } from '../../api'
import { getOrderStatusLabels } from '../../constants'
import { useOrdersMessages } from '../../messages'
import {
  createOrderFormSchema,
  emptyOrderForm,
  toOrderFormValues,
} from '../../schemas'
import type { Order } from '../../types'
import { OrderItems } from './OrderItems'

interface OrderFormProps {
  /** Edit this order; omit to create a new one. */
  order?: Order
  onSuccess: () => void
  /** Shows «Cancel» next to «Save» (pages). A `FormDialog` has its own. */
  onCancel?: () => void
}

/** Create/edit order — only the form. The page or dialog around it is the caller's. */
export function OrderForm({ order, onSuccess, onCancel }: OrderFormProps) {
  const { locale, t } = useOrdersMessages()
  const orderFormSchema = useMemo(() => createOrderFormSchema(locale), [locale])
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
          {(field) => <field.Input label={t.fields.code} dir="ltr" />}
        </form.AppField>
        <form.AppField name="customer">
          {(field) => <field.Input label={t.fields.customer} />}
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
            <field.Select
              label={t.fields.status}
              options={getOrderStatusLabels(locale)}
            />
          )}
        </form.AppField>
        <form.AppField name="total">
          {(field) => (
            <field.MoneyInput
              label={t.fields.total}
              unit={locale === 'en' ? 'Toman' : undefined}
            />
          )}
        </form.AppField>
        <form.AppField name="createdAt">
          {(field) => <field.DatePicker label={t.fields.createdAt} />}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values.status}>
          {(status) =>
            status === 'cancelled' && (
              <div className="md:col-span-2">
                <form.AppField name="note">
                  {(field) => <field.Textarea label={t.fields.note} />}
                </form.AppField>
              </div>
            )
          }
        </form.Subscribe>
      </FieldGroup>

      <OrderItems form={form} />

      <FormActions sticky>
        <form.SubmitButton />
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t.form.cancel}
          </Button>
        )}
      </FormActions>
    </Form>
  )
}
