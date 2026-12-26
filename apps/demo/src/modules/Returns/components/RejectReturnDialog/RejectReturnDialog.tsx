import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'
import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { rejectReturn } from '../../api'
import { getReturnsMessages } from '../../messages'
import { createRejectReturnSchema } from '../../schemas'
import type { ReturnRequest } from '../../types'

export interface RejectReturnDialogProps {
  request: ReturnRequest
  onDone?: () => void
}

function RejectReturnForm({
  request,
  onSuccess,
}: {
  request: ReturnRequest
  onSuccess: () => void
}) {
  const { locale } = useDemoLocale()
  const t = getReturnsMessages(locale).rejectDialog
  const schema = createRejectReturnSchema(locale)
  const reject = useMutation(rejectReturn())

  const form = useAppForm({
    defaultValues: { reason: '' },
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      const parsed = schema.parse(value)
      await reject.mutateAsync({ id: request.id, reason: parsed.reason })
      onSuccess()
    },
  })

  return (
    <Form form={form} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5">
        {t.quickReasons.map((preset) => (
          <Button
            key={preset}
            type="button"
            variant="outline"
            size="xs"
            onClick={() => form.setFieldValue('reason', preset)}
          >
            {preset}
          </Button>
        ))}
      </div>
      <FieldGroup>
        <form.AppField name="reason">
          {(field) => (
            <field.Textarea
              label={t.reasonLabel}
              placeholder={t.reasonPlaceholder}
              rows={4}
              required
            />
          )}
        </form.AppField>
      </FieldGroup>
      <FormActions>
        <form.SubmitButton color="destructive">{t.submit}</form.SubmitButton>
      </FormActions>
    </Form>
  )
}

export const RejectReturnDialog = createModal<RejectReturnDialogProps>(
  ({ request, onDone }) => {
    const modal = useModal()
    const { locale } = useDemoLocale()
    const t = getReturnsMessages(locale).rejectDialog

    return (
      <FormDialog title={t.title(request.code)} description={t.description}>
        <RejectReturnForm
          request={request}
          onSuccess={() => {
            modal.hide()
            onDone?.()
          }}
        />
      </FormDialog>
    )
  },
)
