import {
  create,
  hide,
  type NiceModalHandler,
  Provider,
  show,
  useModal as useNiceModal,
} from '@ebay/nice-modal-react'

/**
 * Wraps a component so it can be opened from anywhere with `showModal`. Inside it, `useModal()`
 * gives `visible`, `hide`, `resolve`, … (nice-modal).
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
 */
export const createModal = create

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
