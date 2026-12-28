import { useMemo } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { FieldRow, withForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldLegend, FieldSet } from '@bonyad/ui/field'
import { IconPlus, IconTrash } from '@tabler/icons-react'

import type { Product } from '@/modules/Products/types'

import { useOrdersMessages } from '../../messages'
import { emptyOrderForm, emptyOrderItem } from '../../schemas'
import type { Order } from '../../types'

/** The order's line items: a TanStack array field (`mode="array"`), split out with `withForm`. */
export const OrderItems = withForm({
  defaultValues: emptyOrderForm,
  props: {
    products: [] as Product[],
    order: undefined as Order | undefined,
  },
  render: function Render({ form, products, order }) {
    const { locale, t } = useOrdersMessages()
    const { formatMoney, formatNumber } = useRavandStrings()

    const { productOptions, priceMap } = useMemo(() => {
      const options: Record<string, string> = {}
      const prices = new Map<string, number>()
      for (const product of products) {
        options[product.id] = locale === 'en' ? product.nameEn : product.name
        prices.set(product.id, product.price)
      }
      // Keep historical line items selectable even if a product was removed from catalog.
      for (const item of order?.items ?? []) {
        if (!options[item.productId]) {
          options[item.productId] = locale === 'en' ? item.nameEn : item.name
        }
        prices.set(item.productId, item.price)
      }
      return { productOptions: options, priceMap: prices }
    }, [products, order?.items, locale])

    return (
      <form.AppField name="items" mode="array">
        {(items) => (
          <FieldSet>
            <FieldLegend>{t.fields.items}</FieldLegend>
            {items.state.value.map((row, i) => {
              const unitPrice = row.productId
                ? priceMap.get(row.productId)
                : undefined
              const lineTotal =
                unitPrice !== undefined && row.qty && row.qty > 0
                  ? unitPrice * row.qty
                  : undefined

              return (
                <div
                  key={i}
                  className="flex flex-col gap-2 md:flex-row md:items-start"
                >
                  <div className="min-w-0 md:flex-1">
                    <form.AppField name={`items[${i}].productId`}>
                      {(field) => (
                        <field.Combobox
                          label={t.fields.itemName}
                          placeholder={t.form.productPlaceholder}
                          options={productOptions}
                        />
                      )}
                    </form.AppField>
                  </div>
                  <FieldRow className="md:basis-2/5">
                    <div className="min-w-0 flex-1">
                      <form.AppField name={`items[${i}].qty`}>
                        {(field) => (
                          <field.NumberInput label={t.fields.qty} min={1} />
                        )}
                      </form.AppField>
                    </div>
                    {lineTotal !== undefined && (
                      <span className="hidden h-10 shrink-0 items-center text-xs text-muted-foreground tabular-nums sm:inline-flex">
                        {formatMoney(lineTotal)}
                      </span>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t.form.removeItem(formatNumber(i + 1))}
                      disabled={items.state.value.length === 1}
                      onClick={() => items.removeValue(i)}
                    >
                      <IconTrash />
                    </Button>
                  </FieldRow>
                </div>
              )
            })}
            <div>
              <Button
                type="button"
                variant="outline"
                onClick={() => items.pushValue({ ...emptyOrderItem })}
              >
                <IconPlus data-icon="inline-start" />
                {t.form.addItem}
              </Button>
            </div>
          </FieldSet>
        )}
      </form.AppField>
    )
  },
})
