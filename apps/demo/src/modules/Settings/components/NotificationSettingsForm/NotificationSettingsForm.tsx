import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { updateSettings } from '../../api'
import { settingsMessages } from '../../messages'
import { createNotificationSettingsSchema } from '../../schemas'
import type { StoreSettings } from '../../types'

const switches = [
  { name: 'newOrder', help: 'newOrderHelp' },
  { name: 'lowStock', help: 'lowStockHelp' },
  { name: 'dailyDigest', help: 'dailyDigestHelp' },
  { name: 'errorWebhook', help: 'errorWebhookHelp' },
] as const

export function NotificationSettingsForm({
  settings,
  readOnly,
}: {
  settings: StoreSettings
  readOnly: boolean
}) {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  const schema = createNotificationSettingsSchema(locale)
  const save = useMutation(updateSettings())
  const form = useAppForm({
    defaultValues: settings.notifications,
    validators: { onChange: schema },
    onSubmit: async ({ value, formApi }) => {
      if (readOnly) return
      const saved = await save.mutateAsync({
        notifications: schema.parse(value),
      })
      formApi.reset(saved.notifications)
    },
  })

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup>
        {switches.map(({ name, help }) => (
          <form.AppField name={name} key={name}>
            {(field) => (
              <field.Switch
                label={t[name]}
                description={t[help]}
                disabled={readOnly}
              />
            )}
          </form.AppField>
        ))}
      </FieldGroup>
      <form.AppField name="digestFrequency">
        {(field) => (
          <field.RadioGroup
            label={t.digestFrequency}
            options={t.frequencies}
            orientation="horizontal"
            disabled={readOnly}
          />
        )}
      </form.AppField>
      <FieldGroup>
        <form.AppField name="quietHours">
          {(field) => (
            <field.Switch
              label={t.quietHours}
              description={t.quietHoursHelp}
              disabled={readOnly}
            />
          )}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values.quietHours}>
          {(quietHours) =>
            quietHours && (
              <div className="grid gap-4 sm:grid-cols-2">
                <form.AppField name="quietFrom">
                  {(field) => (
                    <field.TimeInput
                      label={t.quietFrom}
                      disabled={readOnly}
                      required
                    />
                  )}
                </form.AppField>
                <form.AppField name="quietTo">
                  {(field) => (
                    <field.TimeInput
                      label={t.quietTo}
                      disabled={readOnly}
                      required
                    />
                  )}
                </form.AppField>
              </div>
            )
          }
        </form.Subscribe>
      </FieldGroup>
      {!readOnly && (
        <FormActions>
          <form.SubmitButton />
        </FormActions>
      )}
    </Form>
  )
}
