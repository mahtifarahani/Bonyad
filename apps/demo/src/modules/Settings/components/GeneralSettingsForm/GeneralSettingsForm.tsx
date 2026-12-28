import { useRavandStrings } from '@bonyad/ravand/app'
import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'
import type { z } from 'zod'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { updateSettings } from '../../api'
import { settingsMessages } from '../../messages'
import { createGeneralSettingsSchema } from '../../schemas'
import type { StoreSettings } from '../../types'
import { BrandPreview } from '../BrandPreview'

export function GeneralSettingsForm({
  settings,
  readOnly,
}: {
  settings: StoreSettings
  readOnly: boolean
}) {
  const { locale } = useDemoLocale()
  const { formatNumber } = useRavandStrings()
  const t = settingsMessages[locale]
  const schema = createGeneralSettingsSchema(locale)
  const save = useMutation(updateSettings())
  const toValues = ({
    storeNameFa,
    storeNameEn,
    supportEmail,
    currency,
    taxRate,
    brandColor,
  }: StoreSettings): z.input<typeof schema> => ({
    storeNameFa,
    storeNameEn,
    supportEmail,
    currency,
    taxRate,
    brandColor,
    files: [],
  })
  const form = useAppForm({
    defaultValues: toValues(settings),
    validators: { onChange: schema },
    onSubmit: async ({ value, formApi }) => {
      if (readOnly) return
      const { files, ...general } = schema.parse(value)
      const logoName = files[0]?.name
      const saved = await save.mutateAsync({ ...general, logoName })
      formApi.reset(toValues(saved))
    },
  })

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <form.AppField name="storeNameFa">
          {(field) => (
            <field.Input
              label={t.storeNameFa}
              dir="rtl"
              readOnly={readOnly}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="storeNameEn">
          {(field) => (
            <field.Input
              label={t.storeNameEn}
              dir="ltr"
              readOnly={readOnly}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="supportEmail">
          {(field) => (
            <field.Input
              label={t.email}
              type="email"
              dir="ltr"
              readOnly={readOnly}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="currency">
          {(field) => (
            <field.Select
              label={t.currency}
              options={t.currencies}
              disabled={readOnly}
              required
            />
          )}
        </form.AppField>
      </FieldGroup>
      <form.AppField name="taxRate">
        {(field) => (
          <field.Slider
            label={t.taxRate}
            min={0}
            max={25}
            disabled={readOnly}
            format={(value) => formatNumber(value / 100, { style: 'percent' })}
          />
        )}
      </form.AppField>
      <div className="grid gap-6 sm:grid-cols-2">
        <form.AppField name="brandColor">
          {(field) => (
            <field.ColorPicker
              label={t.brandColor}
              description={t.brandColorHelp}
              disabled={readOnly}
            />
          )}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values}>
          {(values) => (
            <BrandPreview
              color={values.brandColor}
              storeName={
                locale === 'en' ? values.storeNameEn : values.storeNameFa
              }
            />
          )}
        </form.Subscribe>
      </div>
      {settings.logoName && (
        <p className="text-sm text-muted-foreground">
          {t.currentLogo} <bdi>{settings.logoName}</bdi>
        </p>
      )}
      {!readOnly && (
        <>
          <form.AppField name="files">
            {(field) => (
              <field.FileDropzone
                label={t.logo}
                dropTitle={t.drop}
                buttonLabel={t.choose}
                removeLabel={(file) => t.removeFile(file.name)}
                className="[&_[data-slot=empty-description]]:hidden"
                formatSize={(bytes) =>
                  t.size(formatNumber(Math.max(1, Math.round(bytes / 1024))))
                }
                accept="image/*"
              />
            )}
          </form.AppField>
          <FormActions>
            <form.SubmitButton />
          </FormActions>
        </>
      )}
    </Form>
  )
}
