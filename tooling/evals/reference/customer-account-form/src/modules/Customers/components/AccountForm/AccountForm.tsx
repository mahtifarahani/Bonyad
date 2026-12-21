import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'

interface AccountValues {
  password: string
  credit: number | undefined
  expiresAt: string
  active: boolean
}

export function AccountForm({
  onSave,
}: {
  onSave: (value: AccountValues) => Promise<void>
}) {
  const defaultValues: AccountValues = {
    password: '',
    credit: undefined,
    expiresAt: '',
    active: true,
  }
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      await onSave(value)
    },
  })
  useLeaveGuard(form)
  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup>
        <form.AppField name="password">
          {(field) => <field.PasswordInput label="رمز عبور" />}
        </form.AppField>
        <form.AppField name="credit">
          {(field) => <field.MoneyInput label="سقف اعتبار" />}
        </form.AppField>
        <form.AppField name="expiresAt">
          {(field) => <field.DatePicker label="تاریخ انقضا" />}
        </form.AppField>
        <form.AppField name="active">
          {(field) => <field.Switch label="حساب فعال" />}
        </form.AppField>
      </FieldGroup>
      <FormActions>
        <form.SubmitButton />
      </FormActions>
    </Form>
  )
}
