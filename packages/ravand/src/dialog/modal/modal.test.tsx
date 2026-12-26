import { Dialog, DialogContent, DialogTitle } from '@bonyad/ui/dialog'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../app'
import { createModal, modalDialogProps, showModal, useModal } from './modal'

const PickDialog = createModal(({ name }: { name?: string }) => {
  const modal = useModal()
  return (
    <Dialog {...modalDialogProps(modal)}>
      <DialogContent>
        <DialogTitle>انتخاب {name}</DialogTitle>
        <button
          type="button"
          onClick={() => {
            modal.resolve('picked')
            void modal.hide()
          }}
        >
          برداشتن
        </button>
        <button type="button" onClick={() => void modal.hide()}>
          پنهان
        </button>
      </DialogContent>
    </Dialog>
  )
})

/** Gives its result only when the closing animation has ended. */
const LateDialog = createModal(() => {
  const modal = useModal()
  return (
    <Dialog
      {...modalDialogProps(modal)}
      onOpenChangeComplete={(open) => {
        if (open) return
        modal.resolve('late')
        modal.remove()
      }}
    >
      <DialogContent>
        <DialogTitle>دیرهنگام</DialogTitle>
        <button type="button" onClick={() => void modal.hide()}>
          پنهان
        </button>
      </DialogContent>
    </Dialog>
  )
})

function open(modal: typeof PickDialog, args?: { name: string }) {
  const settled = vi.fn<(value: unknown) => void>()
  act(() => {
    void showModal(modal, args).then(settled)
  })
  return settled
}

const mount = () =>
  render(
    <StrictMode>
      <RavandProvider locale="fa-IR">{null}</RavandProvider>
    </StrictMode>,
  )

describe('types', () => {
  it('asks for the required props of a modal, and only for those', () => {
    const Edit = createModal(({ id }: { id: string; note?: string }) => id)
    // Never called: this only type-checks.
    const calls = () => {
      void showModal(PickDialog)
      void showModal(PickDialog, { name: 'نشانی' })
      void showModal(Edit, { id: '1' })
      // @ts-expect-error -- `id` is required
      void showModal(Edit)
      // @ts-expect-error -- `id` is a string
      void showModal(Edit, { id: 1 })
    }
    expect(calls).toBeTypeOf('function')
  })

  it('types the result by the variable, always with undefined, next to the props', () => {
    const Pick = createModal(({ id }: { id: string }) => id)
    const calls = async () => {
      const picked: string | undefined = await showModal(Pick, { id: '1' })
      // @ts-expect-error -- a closed modal gives undefined
      const sure: string = await showModal(Pick, { id: '1' })
      // @ts-expect-error -- `id` is still required
      const missing: string | undefined = await showModal(Pick)
      return [picked, sure, missing]
    }
    expect(calls).toBeTypeOf('function')
  })
})

describe('showModal', () => {
  it('settles with the value the modal resolves', async () => {
    mount()
    const settled = open(PickDialog, { name: 'نشانی' })
    await screen.findByRole('dialog', { name: 'انتخاب نشانی' })
    expect(settled).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'برداشتن' }))
    await waitFor(() => expect(settled).toHaveBeenCalledWith('picked'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(settled).toHaveBeenCalledTimes(1)
  })

  it('settles with undefined when the user just closes it, and again next time', async () => {
    mount()
    for (let i = 0; i < 2; i++) {
      const settled = open(PickDialog)
      const dialog = await screen.findByRole('dialog')
      fireEvent.keyDown(dialog, { key: 'Escape' })
      await waitFor(() => expect(settled).toHaveBeenCalledWith(undefined))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    }
  })

  it('settles with undefined after modal.hide()', async () => {
    mount()
    const settled = open(PickDialog)
    fireEvent.click(await screen.findByRole('button', { name: 'پنهان' }))
    await waitFor(() => expect(settled).toHaveBeenCalledWith(undefined))
  })

  it('takes a result given after modal.hide(), when the dialog has closed', async () => {
    mount()
    const settled = open(LateDialog)
    fireEvent.click(await screen.findByRole('button', { name: 'پنهان' }))
    await waitFor(() => expect(settled).toHaveBeenCalledWith('late'))
  })

  it('ends the earlier call when the modal is shown again while open', async () => {
    mount()
    const first = open(PickDialog, { name: 'الف' })
    await screen.findByRole('dialog', { name: 'انتخاب الف' })
    const second = open(PickDialog, { name: 'ب' })
    await screen.findByRole('dialog', { name: 'انتخاب ب' })
    await waitFor(() => expect(first).toHaveBeenCalledWith(undefined))
    fireEvent.click(screen.getByRole('button', { name: 'برداشتن' }))
    await waitFor(() => expect(second).toHaveBeenCalledWith('picked'))
  })

  it('returns focus to the trigger element after closing', async () => {
    render(
      <StrictMode>
        <RavandProvider locale="fa-IR">
          <button type="button" onClick={() => void showModal(PickDialog)}>
            باز کردن
          </button>
        </RavandProvider>
      </StrictMode>,
    )
    const trigger = screen.getByRole('button', { name: 'باز کردن' })
    trigger.focus()
    expect(document.activeElement).toBe(trigger)
    fireEvent.click(trigger)
    const dialog = await screen.findByRole('dialog')
    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })
})
