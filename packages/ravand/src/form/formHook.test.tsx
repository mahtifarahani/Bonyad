import { createFormHook } from '@tanstack/react-form'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as z from 'zod'

import { RavandProvider } from '../app'
import * as form from './index'
import {
  fieldContext,
  Form,
  formContext,
  InputField,
  ravandFieldComponents,
  ravandFormComponents,
  SelectField,
  SubmitButton,
  useAppForm,
} from './index'

// A panel's own, lighter form hook: only the fields it uses.
const lite = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { Input: InputField, Select: SelectField },
  formComponents: { SubmitButton },
})

const schema = z.object({
  title: z.string().min(1, 'عنوان را وارد کنید'),
  status: z.enum(['open', 'done'], 'وضعیت را انتخاب کنید'),
})

type Values = { title: string; status: 'open' | 'done' | undefined }

/** The same form, with Ravand's `useAppForm` or the lite hook. */
function OrderForm({
  hook,
  onSubmit,
}: {
  hook: typeof useAppForm | typeof lite.useAppForm
  onSubmit: (value: Values) => void
}) {
  const f = (hook as typeof lite.useAppForm)({
    defaultValues: { title: '', status: undefined } as Values,
    validators: { onChange: schema },
    onSubmit: ({ value }) => onSubmit(value),
  })
  return (
    <Form form={f}>
      <f.AppField name="title">
        {(field) => <field.Input label="عنوان" />}
      </f.AppField>
      <f.AppField name="status">
        {(field) => (
          <field.Select
            label="وضعیت"
            options={{ open: 'باز', done: 'انجام‌شده' }}
          />
        )}
      </f.AppField>
      <f.AppForm>
        <f.SubmitButton />
      </f.AppForm>
    </Form>
  )
}

const renderForm = (hook: typeof useAppForm | typeof lite.useAppForm) => {
  const onSubmit = vi.fn<(value: Values) => void>()
  const view = render(
    <RavandProvider locale="fa-IR" theme={false}>
      <OrderForm hook={hook} onSubmit={onSubmit} />
    </RavandProvider>,
  )
  return { ...view, onSubmit }
}

describe('form hooks', () => {
  it('exports every registered field by name, as `<Name>Field`', () => {
    const exported: Record<string, unknown> = { ...form }
    const missing = Object.entries(ravandFieldComponents)
      .filter(([name, component]) => exported[`${name}Field`] !== component)
      .map(([name]) => name)
    expect(missing).toEqual([])
    expect(SubmitButton).toBe(ravandFormComponents.SubmitButton)
  })

  it('renders the same markup with a lite createFormHook as with useAppForm', () => {
    const full = renderForm(useAppForm).container.innerHTML
    const ids = (html: string) => html.replace(/(_r_|«r|:r)[\w:»]*/g, 'id')
    const lite1 = renderForm(lite.useAppForm).container.innerHTML
    expect(ids(lite1)).toBe(ids(full))
  })

  it('validates and submits the same with only the fields it registers', async () => {
    const { onSubmit } = renderForm(lite.useAppForm)
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    expect(await screen.findByText('عنوان را وارد کنید')).toBeTruthy()
    expect(screen.getByText('وضعیت را انتخاب کنید')).toBeTruthy()

    fireEvent.change(screen.getByRole('textbox', { name: /عنوان/ }), {
      target: { value: 'میز' },
    })
    fireEvent.click(screen.getByRole('combobox', { name: /وضعیت/ }))
    const option = await screen.findByRole('option', { name: 'باز' })
    fireEvent.click(option)
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ title: 'میز', status: 'open' }),
    )
  })
})
