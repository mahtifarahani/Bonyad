import { type ReactNode, useState } from 'react'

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
import { FormActionsTarget } from './formActionsTarget'

export interface FormDialogProps {
  title: ReactNode
  description?: ReactNode
  /** The form. Its `FormActions` render in the footer, after «انصراف» ("Cancel"). */
  children: ReactNode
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
  className,
}: FormDialogProps) {
  const t = useRavandStrings()
  const modal = useModal()
  const isMobile = useIsMobile()
  const [footer, setFooter] = useState<HTMLElement | null>(null)
  const footerSlot = <span ref={setFooter} className="contents" />
  const body = <FormActionsTarget value={footer}>{children}</FormActionsTarget>

  if (isMobile) {
    return (
      <Drawer showSwipeHandle {...modalDialogProps(modal)}>
        {/* `--available-height` is UI SDK's: the screen without the keyboard. */}
        <DrawerContent className="max-h-[min(88dvh,calc(var(--available-height,100dvh)-1.5rem))]">
          <DrawerHeader className="border-b pb-4">
            <DrawerTitle>{title}</DrawerTitle>
            {description && (
              <DrawerDescription>{description}</DrawerDescription>
            )}
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-6 [--scroll-fade-reveal:1.5rem] [--scroll-fade-size:2.5rem] supports-[animation-timeline:scroll()]:scroll-fade-y">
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
    <Dialog {...modalDialogProps(modal)}>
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
        <div className="-mx-3 -my-1 min-h-0 overflow-x-hidden overflow-y-auto px-3 py-1 [--scroll-fade-reveal:1.5rem] [--scroll-fade-size:2.5rem] supports-[animation-timeline:scroll()]:scroll-fade-y">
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
