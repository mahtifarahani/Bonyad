import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'
import { Form, FormActions, useAppForm } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'
import * as z from 'zod'

import { useOrdersMessages } from '../../../../messages'
import {
  createOrderView,
  type SavedOrderView,
  type SavedViewScope,
} from '../../api'

interface SaveViewDialogProps {
  params: Record<string, unknown>
  onSaved: (view: SavedOrderView) => void
}

/** Short modal form to name and save the current Orders URL state as a reusable view. */
export const SaveViewDialog = createModal<SaveViewDialogProps>(
  ({ params, onSaved }) => {
    const modal = useModal()
    const { t } = useOrdersMessages()
    const create = useMutation(createOrderView())

    const schema = z.object({
      name: z.string().trim().min(1, t.views.nameRequired),
      scope: z.enum(['private', 'shared']),
      isDefault: z.boolean(),
    })

    const form = useAppForm({
      defaultValues: {
        name: '',
        scope: 'private' as SavedViewScope,
        isDefault: false,
      },
      validators: { onChange: schema },
      onSubmit: async ({ value }) => {
        const saved = await create.mutateAsync({
          name: value.name.trim(),
          scope: value.scope,
          isDefault: value.isDefault,
          params,
        })
        onSaved(saved)
        modal.hide()
      },
    })

    return (
      <FormDialog title={t.views.dialogTitle}>
        <Form form={form}>
          <FieldGroup>
            <form.AppField name="name">
              {(field) => (
                <field.Input
                  label={t.views.nameLabel}
                  placeholder={t.views.namePlaceholder}
                />
              )}
            </form.AppField>
            <form.AppField name="scope">
              {(field) => (
                <field.SegmentedControl
                  label={t.views.scopeLabel}
                  options={{
                    private: t.views.scopePrivate,
                    shared: t.views.scopeShared,
                  }}
                />
              )}
            </form.AppField>
            <form.AppField name="isDefault">
              {(field) => (
                <field.Switch
                  label={t.views.defaultLabel}
                  description={t.views.defaultDescription}
                />
              )}
            </form.AppField>
          </FieldGroup>
          <FormActions>
            <Button
              type="button"
              variant="outline"
              onClick={() => modal.hide()}
            >
              {t.form.cancel}
            </Button>
            <form.SubmitButton />
          </FormActions>
        </Form>
      </FormDialog>
    )
  },
)
