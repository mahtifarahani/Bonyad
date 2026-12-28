import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../app'
import { Form, FormActions, useAppForm } from '../../form'
import { createModal, showModal, useModal } from '../modal/modal'
import * as showConfirmModule from '../showConfirm/showConfirm'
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

  it('asks for confirmation before discarding unsaved edits on desktop', async () => {
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    open()
    await screen.findByRole('dialog', { name: 'سفارش جدید' })
    fireEvent.change(title(), { target: { value: 'پیش‌نویس' } })

    // Trying to close shows the confirm prompt and keeps the form dialog open.
    fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
    expect(
      await screen.findByRole('alertdialog', { name: 'تغییرات ذخیره نشده‌اند' }),
    ).toBeTruthy()

    // Staying keeps the dialog and the typed value intact.
    fireEvent.click(screen.getByRole('button', { name: 'ماندن' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(screen.getByRole('dialog', { name: 'سفارش جدید' })).toBeTruthy()
    expect(title().value).toBe('پیش‌نویس')

    // Confirming discard closes the form dialog.
    fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
    await screen.findByRole('alertdialog', { name: 'تغییرات ذخیره نشده‌اند' })
    fireEvent.click(screen.getByRole('button', { name: 'خروج' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('asks for confirmation in English when locale is en-US and respects explicit dirty prop', async () => {
    const ControlledDialog = createModal(({ dirty }: { dirty?: boolean }) => {
      const modal = useModal()
      return (
        <FormDialog title="New order" dirty={dirty}>
          <TitleForm onSuccess={() => modal.hide()} />
        </FormDialog>
      )
    })

    render(<RavandProvider locale="en-US">{null}</RavandProvider>)
    act(() => {
      void showModal(ControlledDialog, { dirty: true })
    })
    await screen.findByRole('dialog', { name: 'New order' })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(
      await screen.findByRole('alertdialog', {
        name: 'You have unsaved changes',
      }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    // Explicit dirty={false} closes immediately even after editing.
    act(() => {
      void showModal(ControlledDialog, { dirty: false })
    })
    await screen.findByRole('dialog', { name: 'New order' })
    fireEvent.change(title(), { target: { value: 'Draft' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('triggers dirty-close confirmation on non-native form updates without DOM input/change events', async () => {
    function NonNativeForm() {
      const form = useAppForm({
        defaultValues: { deliveryDate: '' },
        onSubmit: async () => {},
      })
      return (
        <Form form={form}>
          <button
            type="button"
            onClick={() => form.setFieldValue('deliveryDate', '2026-12-01')}
          >
            Pick date
          </button>
        </Form>
      )
    }

    const NonNativeDialog = createModal(() => (
      <FormDialog title="Schedule delivery">
        <NonNativeForm />
      </FormDialog>
    ))

    render(<RavandProvider locale="en-US">{null}</RavandProvider>)
    act(() => {
      void showModal(NonNativeDialog)
    })
    await screen.findByRole('dialog', { name: 'Schedule delivery' })

    // Programmatic / non-native control update fires no input/change DOM event.
    fireEvent.click(screen.getByRole('button', { name: 'Pick date' }))

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(
      await screen.findByRole('alertdialog', {
        name: 'You have unsaved changes',
      }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('recovers if showConfirm rejects instead of locking the dialog open', async () => {
    const spy = vi
      .spyOn(showConfirmModule, 'showConfirm')
      .mockRejectedValueOnce(new Error('confirm failed'))
      .mockResolvedValueOnce(true)

    try {
      render(<RavandProvider locale="en-US">{null}</RavandProvider>)
      open()
      await screen.findByRole('dialog', { name: 'سفارش جدید' })
      fireEvent.change(title(), { target: { value: 'Draft' } })

      // First cancel hits the rejected confirm; dialog stays open, lock resets.
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      await waitFor(() => expect(spy).toHaveBeenCalledTimes(1))
      expect(screen.getByRole('dialog', { name: 'سفارش جدید' })).toBeTruthy()

      // Second cancel can still prompt and close the dialog.
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      await waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    } finally {
      spy.mockRestore()
    }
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

    it('asks for confirmation before discarding unsaved edits on mobile drawer', async () => {
      window.innerWidth = 500
      render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
      open()
      await screen.findByRole('dialog', { name: 'سفارش جدید' })
      fireEvent.change(title(), { target: { value: 'موبایل' } })

      fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
      expect(
        await screen.findByRole('alertdialog', {
          name: 'تغییرات ذخیره نشده‌اند',
        }),
      ).toBeTruthy()

      fireEvent.click(screen.getByRole('button', { name: 'ماندن' }))
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
      expect(screen.getByRole('dialog', { name: 'سفارش جدید' })).toBeTruthy()
      expect(title().value).toBe('موبایل')

      fireEvent.click(screen.getByRole('button', { name: 'انصراف' }))
      await screen.findByRole('alertdialog', { name: 'تغییرات ذخیره نشده‌اند' })
      fireEvent.click(screen.getByRole('button', { name: 'خروج' }))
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
