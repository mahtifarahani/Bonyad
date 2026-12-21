import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../app'
import { Form, FormActions, useAppForm } from '../../form'
import { createModal, showModal, useModal } from '../modal/modal'
import { FormDialog } from './FormDialog'

const save = vi.fn<(value: { title: string }) => void>()

function TitleForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useAppForm({
    defaultValues: { title: '' },
    onSubmit: async ({ value }) => {
      await save(value)
      onSuccess()
    },
  })
  return (
    <Form form={form}>
      <form.AppField name="title">
        {(f) => <f.Input label="عنوان" />}
      </form.AppField>
      <FormActions>
        <form.SubmitButton>ذخیره</form.SubmitButton>
      </FormActions>
    </Form>
  )
}

const CreateDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="سفارش جدید">
      <TitleForm onSuccess={() => modal.hide()} />
    </FormDialog>
  )
})

// showModal returns a promise that settles when the modal resolves; don't hand it to act.
const open = () =>
  act(() => {
    void showModal(CreateDialog)
  })
const title = () =>
  screen.getByRole<HTMLInputElement>('textbox', { name: 'عنوان' })

describe('FormDialog', () => {
  it('opens with showModal, shows the title, and closes on «انصراف»', async () => {
    render(<RavandProvider>{null}</RavandProvider>)
    open()
    expect(
      await screen.findByRole('dialog', { name: 'سفارش جدید' }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('submits from the footer, closes on success, and reopens with a fresh form', async () => {
    save.mockClear()
    render(<RavandProvider>{null}</RavandProvider>)
    open()
    await screen.findByRole('dialog')
    fireEvent.change(title(), { target: { value: 'میز' } })
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    await waitFor(() => expect(save).toHaveBeenCalledWith({ title: 'میز' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    open()
    await screen.findByRole('dialog')
    expect(title().value).toBe('')
  })
})
