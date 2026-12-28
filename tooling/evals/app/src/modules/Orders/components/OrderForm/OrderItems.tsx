import { FieldRow, withForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldLegend, FieldSet } from '@bonyad/ui/field'
import { IconPlus, IconTrash } from '@tabler/icons-react'

import { useOrdersMessages } from '../../messages'
import { emptyOrderForm, emptyOrderItem } from '../../schemas'

/** The order's line items: a TanStack array field (`mode="array"`), split out with `withForm`. */
export const OrderItems = withForm({
  defaultValues: emptyOrderForm,
  render: function Render({ form }) {
    const { t } = useOrdersMessages()
    return (
      <form.AppField name="items" mode="array">
        {(items) => (
          <FieldSet>
            <FieldLegend>{t.fields.items}</FieldLegend>
            {items.state.value.map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 md:flex-row md:items-start"
              >
                <div className="min-w-0 md:flex-1">
                  <form.AppField name={`items[${i}].name`}>
                    {(field) => <field.Input label={t.fields.itemName} />}
                  </form.AppField>
                </div>
                <FieldRow className="md:basis-1/3">
                  <div className="min-w-0 flex-1">
                    <form.AppField name={`items[${i}].qty`}>
                      {(field) => (
                        <field.NumberInput label={t.fields.qty} min={1} />
                      )}
                    </form.AppField>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t.form.removeItem(i + 1)}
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
                {t.form.addItem}
              </Button>
            </div>
          </FieldSet>
        )}
      </form.AppField>
    )
  },
})
