import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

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
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    open()
    expect(
      await screen.findByRole('dialog', { name: 'سفارش جدید' }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('submits from the footer, closes on success, and reopens with a fresh form', async () => {
    save.mockClear()
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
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

  it('puts «انصراف» first, then the form actions, on desktop', async () => {
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    open()
    const dialog = await screen.findByRole('dialog')
    const footer = dialog.querySelector('[data-slot="dialog-footer"]')
    expect(footerButtons(footer)).toEqual(['انصراف', 'ذخیره'])
  })

  it('pads the scrollable body so focus rings on the first and last inputs are not clipped', async () => {
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    open()
    const dialog = await screen.findByRole('dialog')
    const body = dialog.querySelector('.overflow-y-auto')
    expect(body?.className).toContain('py-1')
    expect(body?.className).toContain('-my-1')
    expect(body?.className).toContain('px-3')
    expect(body?.className).toContain('-mx-3')
  })

  describe('on mobile', () => {
    const width = window.innerWidth
    afterEach(() => {
      window.innerWidth = width
    })

    it('uses a drawer with the same footer order, the actions stacked on top', async () => {
      window.innerWidth = 500
      render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
      open()
      const drawer = await screen.findByRole('dialog', { name: 'سفارش جدید' })
      const footer = drawer.querySelector('[data-slot="drawer-footer"]')
      expect(footer).toBeTruthy()
      // The same DOM (and tab) order as the desktop dialog…
      expect(footerButtons(footer)).toEqual(['انصراف', 'ذخیره'])
      // …and, like DialogFooter on a narrow screen, the main action shows on top.
      expect(footer?.className).toContain('flex-col-reverse')
      expect(footer?.className).toContain('border-t')
      expect(footer?.className).toContain('border-border/60')
      const body = drawer.querySelector('.overflow-y-auto')
      expect(body?.className).toContain('scroll-fade-y')
      expect(body?.className).toContain('pb-6')
      fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })
  })
})

/** The buttons in a footer, in DOM order (the same as the tab order). */
function footerButtons(footer: Element | null | undefined) {
  return [...(footer?.querySelectorAll('button') ?? [])].map(
    (button) => button.textContent,
  )
}
