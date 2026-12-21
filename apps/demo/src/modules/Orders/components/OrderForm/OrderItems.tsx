import { withForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldLegend, FieldSet } from '@bonyad/ui/field'
import { IconPlus, IconTrash } from '@tabler/icons-react'

import { emptyOrderForm, emptyOrderItem } from '../../schemas'

/** The order's line items: a TanStack array field (`mode="array"`), split out with `withForm`. */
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
                className="flex flex-col gap-2 md:flex-row md:items-end"
              >
                <div className="min-w-0 md:flex-1">
                  <form.AppField name={`items[${i}].name`}>
                    {(field) => <field.Input label="کالا" />}
                  </form.AppField>
                </div>
                <div className="flex items-end gap-2 md:basis-1/3">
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
                </div>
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
