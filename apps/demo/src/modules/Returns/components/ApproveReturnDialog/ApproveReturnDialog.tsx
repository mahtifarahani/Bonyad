import { useRavandStrings } from '@bonyad/ravand/app'
import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'
import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { approveReturn } from '../../api'
import { getReturnsMessages } from '../../messages'
import { createApproveReturnSchema } from '../../schemas'
import type { ReturnRequest } from '../../types'
import { NoteField } from '../NoteField'

export interface ApproveReturnDialogProps {
  request: ReturnRequest
  onDone?: () => void
}

function ApproveReturnForm({
  request,
  onSuccess,
}: {
  request: ReturnRequest
  onSuccess: () => void
}) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = getReturnsMessages(locale).approveDialog
  const formattedMax = strings.formatMoney(request.amount)
  const schema = createApproveReturnSchema(locale, request.amount, formattedMax)
  const approve = useMutation(approveReturn())

  const form = useAppForm({
    defaultValues: {
      mode: 'full' as 'full' | 'partial',
      refundAmount: request.amount as number | undefined,
      note: '',
    },
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      const parsed = schema.parse(value)
      await approve.mutateAsync({
        id: request.id,
        refundAmount: parsed.refundAmount,
        note: parsed.note,
      })
      onSuccess()
    },
  })

  return (
    <Form form={form} className="flex flex-col gap-5">
      <FieldGroup>
        <form.AppField
          name="mode"
          listeners={{
            onChange: ({ value }) => {
              if (value === 'full') {
                form.setFieldValue('refundAmount', request.amount)
              }
            },
          }}
        >
          {(field) => (
            <field.RadioGroup
              label={t.modeLabel}
              options={{ full: t.full, partial: t.partial }}
              orientation="horizontal"
            />
          )}
        </form.AppField>

        <form.Subscribe selector={(s) => s.values.mode}>
          {(mode) => (
            <form.AppField name="refundAmount">
              {(field) => (
                <field.MoneyInput
                  label={t.amountLabel}
                  description={t.amountMax(formattedMax)}
                  max={request.amount}
                  min={1}
                  readOnly={mode === 'full'}
                  required
                />
              )}
            </form.AppField>
          )}
        </form.Subscribe>

        <form.AppField name="note">
          {() => (
            <NoteField
              label={t.noteLabel}
              description={t.noteHelp}
              placeholder={t.notePlaceholder}
            />
          )}
        </form.AppField>
      </FieldGroup>
      <FormActions>
        <form.SubmitButton color="success">{t.submit}</form.SubmitButton>
      </FormActions>
    </Form>
  )
}

export const ApproveReturnDialog = createModal<ApproveReturnDialogProps>(
  ({ request, onDone }) => {
    const modal = useModal()
    const { locale } = useDemoLocale()
    const t = getReturnsMessages(locale).approveDialog

    return (
      <FormDialog title={t.title(request.code)} description={t.description}>
        <ApproveReturnForm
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
