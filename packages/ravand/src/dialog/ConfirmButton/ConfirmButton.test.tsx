import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../app'
import { ConfirmButton } from './ConfirmButton'

function deferred() {
  let resolve = () => {}
  let reject: (error: unknown) => void = () => {}
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function renderButton(onConfirm: () => unknown) {
  render(
    <RavandProvider
      locale="fa-IR"
      errors={{
        toMessage: (e) => `خطا: ${(e as Error).message}`,
        toFieldErrors: () => null,
      }}
    >
      <ConfirmButton
        title="حذف سفارش"
        description="سفارش ORD-1000 حذف شود؟"
        details={<p>این کار برگشت‌پذیر نیست.</p>}
        confirmLabel="حذف"
        confirmVariant="destructive"
        onConfirm={onConfirm}
      >
        حذف سفارش
      </ConfirmButton>
    </RavandProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'حذف سفارش' }))
}

const confirmButton = () => screen.getByRole('button', { name: 'حذف' })

describe('ConfirmButton', () => {
  it('asks first, with the description and extra content', async () => {
    renderButton(() => {})
    expect(
      await screen.findByRole('alertdialog', { name: 'حذف سفارش' }),
    ).toBeTruthy()
    expect(screen.getByText('سفارش ORD-1000 حذف شود؟')).toBeTruthy()
    expect(screen.getByText('این کار برگشت‌پذیر نیست.')).toBeTruthy()
  })

  it('shows a pending state while the action runs, then closes on success', async () => {
    const action = deferred()
    renderButton(() => action.promise)
    await screen.findByRole('alertdialog')
    fireEvent.click(confirmButton())
    await waitFor(() =>
      expect(confirmButton().getAttribute('aria-busy')).toBe('true'),
    )
    expect(
      screen.getByRole('button', { name: 'انصراف' }).hasAttribute('disabled'),
    ).toBe(true)
    action.resolve()
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
  })

  it('shows the failure inside the modal and stays open', async () => {
    const action = deferred()
    renderButton(() => action.promise)
    await screen.findByRole('alertdialog')
    fireEvent.click(confirmButton())
    action.reject(new Error('سفارش ارسال شده است'))
    expect((await screen.findByRole('alert')).textContent).toBe(
      'خطا: سفارش ارسال شده است',
    )
    expect(screen.getByRole('alertdialog')).toBeTruthy()
    expect(confirmButton().getAttribute('aria-busy')).toBeNull()
  })
})
