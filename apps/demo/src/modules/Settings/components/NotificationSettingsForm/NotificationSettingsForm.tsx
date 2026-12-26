import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { updateSettings } from '../../api'
import { settingsMessages } from '../../messages'
import { notificationSettingsSchema } from '../../schemas'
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
  const save = useMutation(updateSettings())
  const form = useAppForm({
    defaultValues: settings.notifications,
    validators: { onChange: notificationSettingsSchema },
    onSubmit: async ({ value, formApi }) => {
      if (readOnly) return
      const saved = await save.mutateAsync({
        notifications: notificationSettingsSchema.parse(value),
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
      {!readOnly && (
        <FormActions>
          <form.SubmitButton />
        </FormActions>
      )}
    </Form>
  )
}
