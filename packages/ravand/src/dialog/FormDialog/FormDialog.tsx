'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@bonyad/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@bonyad/ui/drawer'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../../app'
import { modalDialogProps, useModal } from '../modal/modal'
import { showConfirm } from '../showConfirm/showConfirm'
import { FormActionsTarget } from './formActionsTarget'
import { FormDirtyContext } from './formDirtyContext'

export interface FormDialogProps {
  title: ReactNode
  description?: ReactNode
  /** The form. Its `FormActions` render in the footer, after «انصراف» ("Cancel"). */
  children: ReactNode
  /**
   * Whether the form has unsaved edits. When omitted, `FormDialog` watches for user input inside
   * it and asks for confirmation before discarding on backdrop click, Escape, swipe or Cancel.
   * Pass a boolean to control the guard explicitly (e.g. from `form.state.isDirty`).
   */
  dirty?: boolean
  /** Classes for the desktop dialog, e.g. a width: `sm:max-w-2xl` (default `sm:max-w-lg`). */
  className?: string
}

/**
 * The frame around a form in a modal (shadcn's responsive dialog): a `Dialog` on desktop and a
 * `Drawer` on mobile, with a title, the form, and a footer holding «انصراف» ("Cancel") and the
 * form's `FormActions`. The footer's order is the same on both: «انصراف» first, then the form's
 * actions, so keyboard and screen-reader order never changes; stacked on a narrow screen, the
 * form's main action sits on top in both. Use it inside `createModal(...)` and open it with
 * `showModal`; every opening starts with a fresh form.
 *
 * @example
 * export const CreateOrderDialog = createModal(() => {
 *   const modal = useModal()
 *   return (
 *     <FormDialog title="سفارش جدید">
 *       <OrderForm onSuccess={modal.hide} />
 *     </FormDialog>
 *   )
 * })
 * // anywhere: showModal(CreateOrderDialog)
 */
export function FormDialog({
  title,
  description,
  children,
  dirty,
  className,
}: FormDialogProps) {
  const t = useRavandStrings()
  const modal = useModal()
  const isMobile = useIsMobile()
  const [footer, setFooter] = useState<HTMLElement | null>(null)
  const editedRef = useRef(false)
  const formDirtyRef = useRef<boolean | null>(null)
  const confirmingRef = useRef(false)

  useEffect(() => {
    if (!modal.visible) {
      editedRef.current = false
      formDirtyRef.current = null
    }
  }, [modal.visible])

  const markEdited = () => {
    editedRef.current = true
  }

  const reportFormDirty = useCallback((next: boolean | null) => {
    formDirtyRef.current = next
  }, [])

  const handleOpenChange = (
    open: boolean,
    details?: { cancel?: () => void },
  ) => {
    if (open) return
    const isDirty = dirty ?? formDirtyRef.current ?? editedRef.current
    if (!isDirty) {
      void modal.hide()
      return
    }
    details?.cancel?.()
    if (confirmingRef.current) return
    confirmingRef.current = true
    void showConfirm({
      title: t.leaveTitle,
      description: t.leaveDescription,
      confirmLabel: t.leaveConfirm,
      cancelLabel: t.leaveCancel,
      confirmVariant: 'destructive',
    })
      .then((discard) => {
        if (discard) void modal.hide()
      })
      .catch(() => {})
      .finally(() => {
        confirmingRef.current = false
      })
  }

  const dialogProps = modalDialogProps(modal)
  const footerSlot = <span ref={setFooter} className="contents" />
  const body = (
    <FormDirtyContext value={reportFormDirty}>
      <FormActionsTarget value={footer}>{children}</FormActionsTarget>
    </FormDirtyContext>
  )

  if (isMobile) {
    return (
      <Drawer showSwipeHandle {...dialogProps} onOpenChange={handleOpenChange}>
        {/* `--available-height` is UI SDK's: the screen without the keyboard. */}
        <DrawerContent className="max-h-[min(88dvh,calc(var(--available-height,100dvh)-1.5rem))]">
          <DrawerHeader className="border-b pb-4">
            <DrawerTitle>{title}</DrawerTitle>
            {description && (
              <DrawerDescription>{description}</DrawerDescription>
            )}
          </DrawerHeader>
          <div
            onInputCapture={markEdited}
            onChangeCapture={markEdited}
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-6 [--scroll-fade-reveal:1.5rem] [--scroll-fade-size:2.5rem] supports-[animation-timeline:scroll()]:scroll-fade-y"
          >
            {body}
          </div>
          {/* Same order as the dialog: cancel, then the actions (stacked, the actions on top). */}
          <DrawerFooter className="flex-col-reverse border-t border-border/60 bg-popover pt-4">
            <DrawerClose render={<Button type="button" variant="outline" />}>
              {t.cancel}
            </DrawerClose>
            {footerSlot}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog {...dialogProps} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          'max-h-[90svh] grid-rows-[auto_1fr_auto] sm:max-w-lg',
          className,
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div
          onInputCapture={markEdited}
          onChangeCapture={markEdited}
          className="-mx-3 -my-1 min-h-0 overflow-x-hidden overflow-y-auto px-3 py-1 [--scroll-fade-reveal:1.5rem] [--scroll-fade-size:2.5rem] supports-[animation-timeline:scroll()]:scroll-fade-y"
        >
          {body}
        </div>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t.cancel}
          </DialogClose>
          {footerSlot}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
