import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { saveCustomer } from '../../api'
import { CUSTOMER_STATUS_LABELS } from '../../constants'
import {
  emptyCustomerForm,
  customerFormSchema,
  toCustomerFormValues,
} from '../../schemas'
import type { Customer } from '../../types'

interface CustomerFormProps {
  /** Edit this item; omit to create one. */
  customer?: Customer
  onSuccess: () => void
  /** Shows «انصراف» next to «ذخیره» (pages). A `FormDialog` has its own. */
  onCancel?: () => void
}

/** Create/edit — only the form. The page or dialog around it is the caller's. */
export function CustomerForm({
  customer,
  onSuccess,
  onCancel,
}: CustomerFormProps) {
  const save = useMutation(saveCustomer(customer?.id))
  const form = useAppForm({
    defaultValues: customer
      ? toCustomerFormValues(customer)
      : emptyCustomerForm,
    validators: { onChange: customerFormSchema },
    onSubmit: async ({ value }) => {
      await save.mutateAsync(customerFormSchema.parse(value))
      onSuccess()
    },
  })
  useLeaveGuard(form)

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <form.AppField name="name">
          {(field) => <field.Input label="نام" />}
        </form.AppField>
        <form.AppField name="status">
          {(field) => (
            <field.Select label="وضعیت" options={CUSTOMER_STATUS_LABELS} />
          )}
        </form.AppField>
      </FieldGroup>

      <FormActions>
        <form.SubmitButton />
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            انصراف
          </Button>
        )}
      </FormActions>
    </Form>
  )
}
