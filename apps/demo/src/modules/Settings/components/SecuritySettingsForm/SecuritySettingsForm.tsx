import { useState } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { IconCopy } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { updateSettings } from '../../api'
import { settingsMessages } from '../../messages'
import { createSecuritySettingsSchema, sessionTimeouts } from '../../schemas'
import type { StoreSettings } from '../../types'

const toValues = ({
  twoFactorRequired,
  sessionTimeoutMinutes,
}: StoreSettings['security']) => ({
  password: '',
  confirmPassword: '',
  twoFactorRequired,
  sessionTimeoutMinutes: String(sessionTimeoutMinutes),
})

export function SecuritySettingsForm({
  settings,
  readOnly,
}: {
  settings: StoreSettings
  readOnly: boolean
}) {
  const { locale } = useDemoLocale()
  const { formatNumber } = useRavandStrings()
  const [copyStatus, setCopyStatus] = useState<'copied' | 'copyFailed'>()
  const t = settingsMessages[locale]
  const schema = createSecuritySettingsSchema(locale)
  const save = useMutation(updateSettings())
  const form = useAppForm({
    defaultValues: toValues(settings.security),
    validators: { onChange: schema },
    onSubmit: async ({ value, formApi }) => {
      if (readOnly) return
      const security = schema.parse(value)
      const saved = await save.mutateAsync({
        security: {
          twoFactorRequired: security.twoFactorRequired,
          sessionTimeoutMinutes: Number(security.sessionTimeoutMinutes),
        },
      })
      formApi.reset(toValues(saved.security))
    },
  })

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(settings.security.apiKey)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('copyFailed')
    }
  }

  return (
    <Form form={form} className="flex flex-col gap-6">
      {!readOnly && (
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <form.AppField name="password">
            {(field) => (
              <field.PasswordInput
                label={t.password}
                description={t.passwordHelp}
                autoComplete="new-password"
              />
            )}
          </form.AppField>
          <form.AppField name="confirmPassword">
            {(field) => (
              <field.PasswordInput
                label={t.confirmPassword}
                autoComplete="new-password"
              />
            )}
          </form.AppField>
        </FieldGroup>
      )}
      <form.AppField name="twoFactorRequired">
        {(field) => (
          <field.Switch label={t.twoFactorRequired} disabled={readOnly} />
        )}
      </form.AppField>
      <form.AppField name="sessionTimeoutMinutes">
        {(field) => (
          <field.Select
            label={t.sessionTimeout}
            options={Object.fromEntries(
              sessionTimeouts.map((value) => [
                value,
                t.minutes(formatNumber(Number(value))),
              ]),
            )}
            disabled={readOnly}
          />
        )}
      </form.AppField>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t.apiKey}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted p-2">
          <code dir="ltr" className="break-all text-sm">
            {settings.security.apiKey}
          </code>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void copyKey()}
          >
            <IconCopy data-icon="inline-start" />
            {t.copy}
          </Button>
        </div>
        {copyStatus && (
          <output className="text-sm text-muted-foreground">
            {t[copyStatus]}
          </output>
        )}
      </div>
      {!readOnly && (
        <FormActions>
          <form.SubmitButton />
        </FormActions>
      )}
    </Form>
  )
}
