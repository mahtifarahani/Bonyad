import { useMemo } from 'react'

import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { toISODate } from '@bonyad/ui/lib/locale'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { saveCustomer } from '../../api'
import {
  CUSTOMER_CITIES,
  CUSTOMER_TIER_LABELS_BY_LOCALE,
} from '../../constants'
import { customerText } from '../../messages'
import {
  createCustomerFormSchema,
  emptyCustomerForm,
  toCustomerFormValues,
  toCustomerInput,
} from '../../schemas'
import type { Customer } from '../../types'

interface CustomerFormProps {
  /** Edit this customer; omit to create a new one. */
  customer?: Customer
  onSuccess: () => void
  /** Shows a cancel button next to save (pages). A `FormDialog` has its own. */
  onCancel?: () => void
}

/** Create/edit customer — only the form. The page or dialog around it is the caller's. */
export function CustomerForm({
  customer,
  onSuccess,
  onCancel,
}: CustomerFormProps) {
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const schema = useMemo(() => createCustomerFormSchema(locale), [locale])
  const save = useMutation(saveCustomer(customer?.id))
  const form = useAppForm({
    defaultValues: customer
      ? toCustomerFormValues(customer, locale)
      : emptyCustomerForm,
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      await save.mutateAsync(
        toCustomerInput(schema.parse(value), locale, customer),
      )
      onSuccess()
    },
  })
  useLeaveGuard(form)

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <form.AppField name="name">
          {(field) => <field.Input label={t.name} />}
        </form.AppField>
        <form.AppField name="nameEn">
          {(field) => <field.Input label={t.nameEn} dir="ltr" />}
        </form.AppField>
        <form.AppField name="email">
          {(field) => <field.Input label={t.email} type="email" dir="ltr" />}
        </form.AppField>
        <form.AppField name="phone">
          {(field) => <field.Input label={t.phone} type="tel" dir="ltr" />}
        </form.AppField>
        <form.AppField name="city">
          {(field) => (
            <field.Autocomplete
              label={t.city}
              items={CUSTOMER_CITIES.map((city) => city[locale])}
              placeholder={t.cityPlaceholder}
            />
          )}
        </form.AppField>
        <form.AppField name="birthDate">
          {(field) => (
            <field.DateInput
              label={t.birthDate}
              description={t.birthDateHelp}
              max={toISODate(new Date())}
            />
          )}
        </form.AppField>
        <form.AppField name="tier">
          {(field) => (
            <field.Select
              label={t.tier}
              options={CUSTOMER_TIER_LABELS_BY_LOCALE[locale]}
            />
          )}
        </form.AppField>
        <div className="md:col-span-2">
          <form.AppField name="active">
            {(field) => (
              <field.Switch
                label={t.activeLabel}
                description={t.activeDescription}
              />
            )}
          </form.AppField>
        </div>
        <div className="md:col-span-2">
          <form.AppField name="notes">
            {(field) => <field.Textarea label={t.notes} />}
          </form.AppField>
        </div>
      </FieldGroup>

      <FormActions>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        <form.SubmitButton />
      </FormActions>
    </Form>
  )
}
