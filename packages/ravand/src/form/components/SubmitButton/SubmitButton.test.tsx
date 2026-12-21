import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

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
    finish()
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBeNull())
  })
})
