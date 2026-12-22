import { type ComponentType, type FC, type ReactNode, useId } from 'react'

import {
  create,
  hide,
  type NiceModalHandler,
  type NiceModalHocProps,
  Provider,
  show,
  useModal as useNiceModal,
} from '@ebay/nice-modal-react'
import { HotkeysProvider } from '@tanstack/react-hotkeys'

/**
 * A TanStack Hotkeys scope that owns the keyboard: the page's shortcuts don't fire while it is
 * mounted, and `useHotkey` inside it works (each one gets its own scope, so stacked dialogs
 * work too). `createModal` and `ConfirmButton` wrap their dialogs in it; wrap the content of
 * your own `Dialog` or `Sheet` in it when the page has single-key shortcuts.
 *
 * @example
 * <DialogContent>
 *   <ModalHotkeysScope>
 *     <EditorBody />
 *   </ModalHotkeysScope>
 * </DialogContent>
 */
export function ModalHotkeysScope({ children }: { children: ReactNode }) {
  return (
    <HotkeysProvider scope={`ravand-modal-${useId()}`} exclusive>
      {children}
    </HotkeysProvider>
  )
}

/**
 * Wraps a component so it can be opened from anywhere with `showModal`. Inside it, `useModal()`
 * gives `visible`, `hide`, `resolve`, … (nice-modal). While it is open the page's keyboard
 * shortcuts pause (`ModalHotkeysScope`); `useHotkey` inside the modal still works.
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
 * // anywhere, e.g. a button's onClick:
 * showModal(CreateOrderDialog)
 *
 * @example
 * // With props: optional ones are optional in the type, with no `= {}` default on the parameter.
 * export const CreateDiscountDialog = createModal(({ eventId }: { eventId?: string }) => (
 *   <FormDialog title="کد تخفیف جدید">
 *     <DiscountForm eventId={eventId} />
 *   </FormDialog>
 * ))
 * showModal(CreateDiscountDialog)
 * showModal(CreateDiscountDialog, { eventId: event.id })
 */
export function createModal<
  // oxlint-disable-next-line typescript/no-empty-object-type -- nice-modal's own constraint
  P extends {},
>(Component: ComponentType<P>): FC<P & NiceModalHocProps> {
  return create((props: P) => (
    <ModalHotkeysScope>
      <Component {...props} />
    </ModalHotkeysScope>
  ))
}

/**
 * Opens a modal made with `createModal`, with its props. Returns a promise that settles with
 * the value the modal passes to `modal.resolve(value)`.
 *
 * @example
 * showModal(EditOrderDialog, { orderId: order.id })
 */
export const showModal = show

/**
 * Closes a modal made with `createModal`.
 *
 * @example
 * hideModal(CreateOrderDialog)
 */
export const hideModal = hide

/**
 * Inside a `createModal` component: the modal's `visible` state and `hide` / `remove` /
 * `resolve`.
 *
 * @example
 * const modal = useModal()
 * <Dialog {...modalDialogProps(modal)}>…</Dialog>
 */
export const useModal = useNiceModal

/** Mounted once by `RavandProvider`. */
export const ModalProvider = Provider

/**
 * Binds a shadcn `Dialog`, `AlertDialog`, `Sheet` or `Drawer` to a `createModal` modal: open
 * while visible, `hide()` when the user closes it, unmounted after the close animation so the
 * next `showModal` starts fresh.
 *
 * @example
 * const modal = useModal()
 * <Dialog {...modalDialogProps(modal)}>
 *   <DialogContent>…</DialogContent>
 * </Dialog>
 */
export function modalDialogProps(modal: NiceModalHandler) {
  return {
    open: modal.visible,
    onOpenChange: (open: boolean) => {
      if (!open) void modal.hide()
    },
    onOpenChangeComplete: (open: boolean) => {
      if (!open) modal.remove()
    },
  }
}
