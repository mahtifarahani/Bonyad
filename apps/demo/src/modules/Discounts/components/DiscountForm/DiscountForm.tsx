import { useState } from 'react'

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
import { IconSparkles } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  createDiscount,
  discountProductsQuery,
  updateDiscount,
} from '../../api'
import { DISCOUNT_CATEGORY_LABELS, DISCOUNT_TYPE_LABELS } from '../../constants'
import { getDiscountsMessages } from '../../messages'
import {
  createDiscountFormSchema,
  type DiscountFormValues,
  emptyDiscountForm,
  toDiscountFormValues,
} from '../../schemas'
import type { Discount, DiscountPayload } from '../../types'
import { CouponPreview } from '../CouponPreview'

const CODE_PREFIXES = ['BNY', 'SAVE', 'SHOP', 'GIFT', 'DEAL']
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateCouponCode() {
  const prefix = CODE_PREFIXES[Math.floor(Math.random() * CODE_PREFIXES.length)]
  let suffix = ''
  for (let i = 0; i < 4; i++) {
    suffix += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return `${prefix}-${suffix}`
}

export interface DiscountFormProps {
  discount?: Discount
  onSuccess?: (saved: Discount) => void
}

export function DiscountForm({ discount, onSuccess }: DiscountFormProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = getDiscountsMessages(locale).form
  const schema = createDiscountFormSchema(locale)
  const create = useMutation(createDiscount())
  const update = useMutation(updateDiscount(discount?.id ?? ''))

  const initialProductLabel = discount
    ? locale === 'en'
      ? discount.productNameEn
      : discount.productName
    : undefined
  const [productLabels] = useState<Map<string, string>>(
    () =>
      new Map(
        discount?.productId && initialProductLabel
          ? [[discount.productId, initialProductLabel]]
          : [],
      ),
  )

  const form = useAppForm({
    defaultValues: discount
      ? toDiscountFormValues(discount, locale)
      : emptyDiscountForm(),
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      const parsed = schema.parse(value)
      const payload: DiscountPayload = {
        code: parsed.code.toUpperCase(),
        title: parsed.title,
        type: parsed.type,
        value:
          parsed.type === 'percent'
            ? parsed.percentValue
            : (parsed.fixedValue ?? 0),
        startsAt: parsed.period!.from,
        endsAt: parsed.period!.to!,
        categories: parsed.categories,
        productId: parsed.productId || undefined,
        usageLimit: parsed.usageLimit ?? null,
        onePerCustomer: parsed.onePerCustomer,
        enabled: parsed.enabled,
        description: parsed.description,
      }
      const saved = discount
        ? await update.mutateAsync(payload)
        : await create.mutateAsync(payload)
      onSuccess?.(saved)
    },
  })

  useLeaveGuard(form)

  return (
    <Form
      form={form}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.sectionBasics}</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <form.AppField name="code">
                    {(field) => (
                      <field.Input
                        label={t.codeLabel}
                        placeholder={t.codePlaceholder}
                        description={t.codeHelp}
                        dir="ltr"
                        className="font-mono uppercase"
                        required
                      />
                    )}
                  </form.AppField>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="sm:mt-7 shrink-0"
                  onClick={() =>
                    form.setFieldValue('code', generateCouponCode())
                  }
                >
                  <IconSparkles data-icon="inline-start" />
                  {t.generate}
                </Button>
              </div>

              <form.AppField name="title">
                {(field) => (
                  <field.Input
                    label={t.titleLabel}
                    placeholder={t.titlePlaceholder}
                    required
                  />
                )}
              </form.AppField>

              <form.AppField name="type">
                {(field) => (
                  <field.RadioGroup
                    label={t.typeLabel}
                    options={DISCOUNT_TYPE_LABELS[locale]}
                    orientation="horizontal"
                  />
                )}
              </form.AppField>

              <form.Subscribe selector={(s) => s.values.type}>
                {(type) =>
                  type === 'percent' ? (
                    <form.AppField name="percentValue">
                      {(field) => (
                        <field.Slider
                          label={t.percentLabel}
                          min={5}
                          max={80}
                          step={5}
                          format={(value) =>
                            strings.formatNumber(value / 100, {
                              style: 'percent',
                            })
                          }
                        />
                      )}
                    </form.AppField>
                  ) : (
                    <form.AppField name="fixedValue">
                      {(field) => (
                        <field.MoneyInput
                          label={t.fixedLabel}
                          min={10_000}
                          required
                        />
                      )}
                    </form.AppField>
                  )
                }
              </form.Subscribe>

              <form.AppField name="period">
                {(field) => (
                  <field.DateRangePicker label={t.periodLabel} required />
                )}
              </form.AppField>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.sectionTargeting}</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <form.AppField name="categories">
                {(field) => (
                  <field.Combobox
                    label={t.categoriesLabel}
                    placeholder={t.categoriesPlaceholder}
                    options={DISCOUNT_CATEGORY_LABELS[locale]}
                    multiple
                  />
                )}
              </form.AppField>

              <form.AppField name="productId">
                {(field) => (
                  <field.AsyncCombobox
                    label={t.productLabel}
                    placeholder={t.productPlaceholder}
                    query={discountProductsQuery}
                    getValue={(item) => item.id}
                    getLabel={(item) => {
                      const label = locale === 'en' ? item.nameEn : item.name
                      productLabels.set(item.id, label)
                      return label
                    }}
                    initialLabel={initialProductLabel}
                  />
                )}
              </form.AppField>

              <form.AppField name="usageLimit">
                {(field) => (
                  <field.NumberInput
                    label={t.usageLimitLabel}
                    description={t.usageLimitDesc}
                    min={1}
                  />
                )}
              </form.AppField>

              <form.AppField name="onePerCustomer">
                {(field) => (
                  <field.Switch
                    label={t.onePerCustomerLabel}
                    description={t.onePerCustomerDesc}
                  />
                )}
              </form.AppField>

              <form.AppField name="enabled">
                {(field) => (
                  <field.Switch
                    label={t.enabledLabel}
                    description={t.enabledDesc}
                  />
                )}
              </form.AppField>

              <form.AppField name="description">
                {(field) => (
                  <field.Textarea
                    label={t.descriptionLabel}
                    placeholder={t.descriptionPlaceholder}
                    rows={3}
                  />
                )}
              </form.AppField>
            </FieldGroup>
          </CardContent>
        </Card>

        <FormActions sticky>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/discounts" />}
          >
            {t.cancel}
          </Button>
          <form.SubmitButton>
            {discount ? t.saveEdit : t.saveCreate}
          </form.SubmitButton>
        </FormActions>
      </div>

      <div className="lg:sticky lg:top-6">
        <form.Subscribe selector={(s) => s.values as DiscountFormValues}>
          {(values) => (
            <CouponPreview
              values={values}
              productLabel={
                values.productId
                  ? productLabels.get(values.productId)
                  : undefined
              }
            />
          )}
        </form.Subscribe>
      </div>
    </Form>
  )
}
