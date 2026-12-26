import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { inviteTeamMember } from '../../../../api'
import { settingsMessages } from '../../../../messages'
import { createInviteSchema, emptyInviteForm } from '../../../../schemas'

export interface InviteMemberFormProps {
  onSuccess?: () => void
}

export function InviteMemberForm({ onSuccess }: InviteMemberFormProps) {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  const schema = createInviteSchema(locale)
  const invite = useMutation(inviteTeamMember())

  const form = useAppForm({
    defaultValues: emptyInviteForm,
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      const parsed = schema.parse(value)
      await invite.mutateAsync(parsed)
      onSuccess?.()
    },
  })

  return (
    <Form form={form} className="flex flex-col gap-5">
      <FieldGroup>
        <form.AppField name="email">
          {(field) => (
            <field.Input
              label={t.teamUi.emailLabel}
              type="email"
              dir="ltr"
              placeholder="name@bonyad.example"
              required
            />
          )}
        </form.AppField>
        <form.AppField name="role">
          {(field) => (
            <field.Select
              label={t.teamUi.roleLabel}
              options={t.rolesLabels}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="note">
          {(field) => (
            <field.Textarea
              label={t.teamUi.noteLabel}
              placeholder={t.teamUi.notePlaceholder}
              rows={3}
            />
          )}
        </form.AppField>
      </FieldGroup>
      <FormActions>
        <form.SubmitButton>{t.teamUi.sendInvite}</form.SubmitButton>
      </FormActions>
    </Form>
  )
}
