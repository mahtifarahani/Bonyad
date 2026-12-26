import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../../app'
import { createModal, FormDialog, showModal } from '../../../dialog'
import { useAppForm } from '../../formHook'
import { Form } from '../Form/Form'
import { FormActions } from './FormActions'

const save = vi.fn<(value: { note: string }) => void>()

/** One form component, used both on a page and in a dialog. */
function NoteForm({ sticky = false }: { sticky?: boolean }) {
  const form = useAppForm({
    defaultValues: { note: '' },
    onSubmit: ({ value }) => save(value),
  })
  return (
    <Form form={form}>
      <form.AppField name="note">
        {(f) => <f.Input label="یادداشت" />}
      </form.AppField>
      <FormActions sticky={sticky}>
        <form.SubmitButton>ثبت</form.SubmitButton>
      </FormActions>
    </Form>
  )
}

const NoteDialog = createModal(() => (
  <FormDialog title="یادداشت جدید">
    <NoteForm />
  </FormDialog>
))

describe('FormActions', () => {
  it('renders in place on a page', async () => {
    save.mockClear()
    render(<NoteForm />)
    const button = screen.getByRole('button', { name: 'ثبت' })
    expect(button.closest('form')).toBe(document.querySelector('form'))
    fireEvent.change(screen.getByRole('textbox', { name: 'یادداشت' }), {
      target: { value: 'سلام' },
    })
    fireEvent.click(button)
    await waitFor(() => expect(save).toHaveBeenCalledWith({ note: 'سلام' }))
  })

  it('moves into the FormDialog footer and still submits the form', async () => {
    save.mockClear()
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    act(() => {
      void showModal(NoteDialog)
    })

    const button = await screen.findByRole('button', { name: 'ثبت' })
    expect(button.closest('form')).toBeNull()
    expect(button.closest('[data-slot="dialog-footer"]')).not.toBeNull()

    fireEvent.change(screen.getByRole('textbox', { name: 'یادداشت' }), {
      target: { value: 'سلام' },
    })
    fireEvent.click(button)
    await waitFor(() => expect(save).toHaveBeenCalledWith({ note: 'سلام' }))
  })

  it('renders a sticky card bar on long pages and ignores sticky inside a FormDialog', async () => {
    const { unmount } = render(<NoteForm sticky />)
    const bar = document.querySelector('[data-slot="form-actions"]')
    expect(bar?.getAttribute('data-sticky')).toBe('true')
    expect(bar?.className).toContain('sticky')
    expect(bar?.className).toContain('bg-card')
    unmount()

    const StickyDialog = createModal(() => (
      <FormDialog title="یادداشت جدید">
        <NoteForm sticky />
      </FormDialog>
    ))
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    act(() => {
      void showModal(StickyDialog)
    })
    const button = await screen.findByRole('button', { name: 'ثبت' })
    expect(button.closest('[data-slot="dialog-footer"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="form-actions"]')).toBeNull()
  })
})
