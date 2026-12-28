import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useAppForm } from '../../formHook'
import { Form } from '../Form/Form'

describe('SubmitButton', () => {
  it('submits its form and shows a pending state while submitting', async () => {
    let finish = () => {}
    function Harness() {
      const form = useAppForm({
        defaultValues: {},
        onSubmit: () => new Promise<void>((resolve) => (finish = resolve)),
      })
      return (
        <Form form={form}>
          <form.SubmitButton>ثبت</form.SubmitButton>
        </Form>
      )
    }
    render(<Harness />)
    const button = screen.getByRole('button', { name: 'ثبت' })
    expect(button.getAttribute('form')).toBe(document.querySelector('form')!.id)
    fireEvent.click(button)
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBe('true'))
    // Looks and reads disabled, but keeps the focus.
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(button.hasAttribute('disabled')).toBe(false)
    finish()
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBeNull())
    expect(button.getAttribute('aria-disabled')).toBeNull()
  })

  it('submits the value its onClick sets, so two buttons can save differently', async () => {
    const onSubmit = vi.fn<(value: { status: string }) => void>()
    function Harness() {
      const form = useAppForm({
        defaultValues: { status: 'draft' },
        onSubmit: ({ value }) => onSubmit(value),
      })
      return (
        <Form form={form}>
          <form.SubmitButton
            onClick={() => form.setFieldValue('status', 'draft')}
          >
            پیش‌نویس
          </form.SubmitButton>
          <form.SubmitButton
            onClick={() => form.setFieldValue('status', 'published')}
          >
            انتشار
          </form.SubmitButton>
        </Form>
      )
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'انتشار' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenLastCalledWith({ status: 'published' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'پیش‌نویس' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenLastCalledWith({ status: 'draft' }),
    )
  })

  it('keeps its text in place under the spinner, so its width and name stay', async () => {
    function Harness() {
      const form = useAppForm({
        defaultValues: {},
        onSubmit: () => new Promise<void>(() => {}),
      })
      return (
        <Form form={form}>
          <form.SubmitButton>ثبت</form.SubmitButton>
        </Form>
      )
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'ثبت' }))
    await waitFor(() =>
      expect(document.querySelector('[data-slot="spinner"], svg')).toBeTruthy(),
    )
    expect(screen.getByRole('button', { name: 'ثبت' }).ariaBusy).toBe('true')
    // Transparent, not hidden: `hidden` would drop the room, `invisible` the name.
    expect(screen.getByText('ثبت').className).toContain('opacity-0')
  })
})
