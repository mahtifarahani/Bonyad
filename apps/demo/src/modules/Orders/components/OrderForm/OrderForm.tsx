import { useEffect, useMemo } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { FieldGroup } from '@bonyad/ui/field'
import { Separator } from '@bonyad/ui/separator'
import { useMutation, useQuery } from '@tanstack/react-query'

import {
  nextOrderCodeQuery,
  orderCustomerSearchQuery,
  orderProductsQuery,
  saveOrder,
} from '../../api'
import { getOrderStatusLabels, getPaymentMethodLabels } from '../../constants'
import { useOrdersMessages } from '../../messages'
import {
  createEmptyOrderForm,
  createOrderFormSchema,
  toOrderFormValues,
} from '../../schemas'
import type { Order } from '../../types'
import { OrderItems } from './OrderItems'

interface OrderFormProps {
  /** Edit this order; omit to create a new one. */
  order?: Order
  /** Optional preloaded next code (e.g. from the route loader). */
  defaultCode?: string
  onSuccess: () => void
  /** Shows «Cancel» next to «Save» (pages). A `FormDialog` has its own. */
  onCancel?: () => void
}

/** Create/edit order — only the form. The page or dialog around it is the caller's. */
export function OrderForm({
  order,
  defaultCode,
  onSuccess,
  onCancel,
}: OrderFormProps) {
  const { locale, t } = useOrdersMessages()
  const { formatMoney } = useRavandStrings()
  const orderFormSchema = useMemo(() => createOrderFormSchema(locale), [locale])
  const save = useMutation(saveOrder(order?.id))
  const products = useQuery(orderProductsQuery())
  const nextCode = useQuery({
    ...nextOrderCodeQuery(),
    enabled: !order && !defaultCode,
  })

  const defaultValues = useMemo(
    () =>
      order
        ? toOrderFormValues(order)
        : createEmptyOrderForm(defaultCode ?? nextCode.data?.code ?? ''),
    [order, defaultCode, nextCode.data?.code],
  )

  const form = useAppForm({
    defaultValues,
    validators: { onChange: orderFormSchema },
    onSubmit: async ({ value }) => {
      await save.mutateAsync(orderFormSchema.parse(value))
      onSuccess()
    },
  })
  useLeaveGuard(form)

  // Suggest the next order code once loaded (e.g. inside Quick Create dialog) if untouched.
  useEffect(() => {
    const suggested = nextCode.data?.code
    if (order || !suggested) return
    const meta = form.getFieldMeta('code')
    if (!form.state.values.code && !meta?.isTouched) {
      form.setFieldValue('code', suggested, { dontUpdateMeta: true })
    }
  }, [order, nextCode.data?.code, form])

  // Price lookup for the live summary: historical price on edited orders, else catalog price.
  const priceByProductId = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of products.data ?? []) {
      map.set(product.id, product.price)
    }
    for (const item of order?.items ?? []) {
      map.set(item.productId, item.price)
    }
    return map
  }, [products.data, order?.items])

  const initialCustomerLabel = order
    ? locale === 'en'
      ? (order.customerEn ?? order.customer)
      : order.customer
    : ''

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <form.AppField name="code">
          {(field) => <field.Input label={t.fields.code} dir="ltr" />}
        </form.AppField>
        <form.AppField name="customerId">
          {(field) => (
            <field.AsyncCombobox
              key={locale}
              label={t.fields.customer}
              placeholder={t.form.customerPlaceholder}
              query={orderCustomerSearchQuery}
              getLabel={(customer) =>
                locale === 'en' ? customer.nameEn : customer.name
              }
              getValue={(customer) => customer.id}
              initialLabel={initialCustomerLabel}
            />
          )}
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
        <form.AppField name="paymentMethod">
          {(field) => (
            <field.Select
              label={t.fields.paymentMethod}
              options={getPaymentMethodLabels(locale)}
            />
          )}
        </form.AppField>
        <form.AppField name="shippingFee">
          {(field) => (
            <field.MoneyInput
              label={t.fields.shippingFee}
              min={0}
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

      <OrderItems form={form} products={products.data ?? []} order={order} />

      <form.Subscribe
        selector={(state) => ({
          items: state.values.items,
          shippingFee: state.values.shippingFee,
        })}
      >
        {({ items, shippingFee }) => {
          const itemsSubtotal = items.reduce((sum, item) => {
            if (!item.productId || !item.qty || item.qty < 1) return sum
            return sum + (priceByProductId.get(item.productId) ?? 0) * item.qty
          }, 0)
          const shipping = Math.max(0, shippingFee ?? 0)
          const grandTotal = itemsSubtotal + shipping
          return (
            <Card size="sm">
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  {t.form.totalsTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">
                    {t.fields.subtotal}
                  </span>
                  <span className="tabular-nums">
                    {formatMoney(itemsSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">
                    {t.fields.shippingFee}
                  </span>
                  <span className="tabular-nums">{formatMoney(shipping)}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4 text-base font-semibold">
                  <span>{t.fields.total}</span>
                  <span className="tabular-nums">
                    {formatMoney(grandTotal)}
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        }}
      </form.Subscribe>

      <FormActions sticky>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {t.form.cancel}
          </Button>
        )}
        <form.SubmitButton />
      </FormActions>
    </Form>
  )
}
