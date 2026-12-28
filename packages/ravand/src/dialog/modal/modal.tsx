'use client'

import {
  type ComponentType,
  createContext,
  type FC,
  type ReactNode,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react'

import {
  create,
  hide,
  Provider,
  show,
  useModal as useNiceModal,
} from '@ebay/nice-modal-react'
import { HotkeysProvider } from '@tanstack/react-hotkeys'

// The public types are Ravand's own: nice-modal's stay out of the declarations (they need the
// global `JSX` namespace that React 19 removed), and the library can be replaced without a break.

/** A component made with `createModal`; open it with `showModal`. */
export type ModalComponent<P = object> = ComponentType<P>

/** What `useModal()` gives inside a modal. */
export interface ModalHandler {
  /** Whether the modal is open (`false` while its closing animation runs). */
  visible: boolean
  /** Closes the modal. */
  hide: () => Promise<unknown>
  /** Unmounts it, once closed. `modalDialogProps` does this after the closing animation. */
  remove: () => void
  /** Settles `showModal`'s promise with a value. */
  resolve: (value?: unknown) => void
  /** Rejects `showModal`'s promise. */
  reject: (reason?: unknown) => void
}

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

/** One `showModal` call: its promise's `resolve` and `reject` (only the first use counts). */
interface ModalCall {
  resolve: (value?: unknown) => void
  reject: (reason?: unknown) => void
}

/**
 * The key `showModal` adds to the modal's args. nice-modal forgets its own promise as soon as the
 * modal hides, so a modal that is only closed would leave `await showModal(…)` waiting forever.
 * A string: `createElement`, which nice-modal uses, drops symbol keys.
 */
const CALL = 'ravandModalCall'

const ModalCallContext = createContext<ModalCall | undefined>(undefined)

function ModalCallProvider({
  call,
  children,
}: {
  call: ModalCall | undefined
  children: ReactNode
}) {
  // Shown again while still open (or closing): the earlier call is over.
  const last = useRef(call)
  useEffect(() => {
    if (last.current !== call) last.current?.resolve()
    last.current = call
  }, [call])
  return <ModalCallContext value={call}>{children}</ModalCallContext>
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
>(Component: ComponentType<P>): ModalComponent<P> {
  return create(({ [CALL]: call, ...props }: P & { [CALL]?: ModalCall }) => (
    <ModalCallProvider call={call}>
      <ModalHotkeysScope>
        <Component {...(props as unknown as P)} />
      </ModalHotkeysScope>
    </ModalCallProvider>
  )) as unknown as ModalComponent<P>
}

/**
 * Opens a modal made with `createModal`, with its props. Returns a promise that settles with
 * the value the modal passes to `modal.resolve(value)`, or with `undefined` once it has closed
 * without one (Escape, «انصراف» or `modal.hide()`).
 *
 * @example
 * showModal(EditOrderDialog, { orderId: order.id })
 *
 * @example
 * // The dialog calls modal.resolve(address), then modal.hide(). Write the result's type on the
 * // variable: `showModal<Address>(…)` would stop TypeScript from reading the dialog's props.
 * const address: Address | undefined = await showModal(PickAddressDialog, { city })
 * if (address) form.setFieldValue('address', address)
 */
export function showModal<T = unknown, P extends object = object>(
  modal: ModalComponent<P>,
  // Required when the modal has a required prop.
  ...[args]: object extends P ? [args?: P] : [args: P]
): Promise<T | undefined> {
  return new Promise<T | undefined>((resolve, reject) => {
    const call = { resolve, reject } as ModalCall
    // nice-modal's own promise still settles a modal made with its `create`.
    show(modal as FC, { ...args, [CALL]: call }).then(
      resolve as ModalCall['resolve'],
      reject,
    )
  })
}

/**
 * Closes a modal made with `createModal`.
 *
 * @example
 * hideModal(CreateOrderDialog)
 */
export function hideModal<P extends object>(
  modal: ModalComponent<P>,
): Promise<unknown> {
  return hide(modal as FC<P>)
}

/**
 * Inside a `createModal` component: the modal's `visible` state and `hide` / `remove` /
 * `resolve`. `resolve(value)` gives `showModal`'s caller its result; call it before or after
 * `hide()`, until the modal is removed.
 *
 * @example
 * const modal = useModal()
 * <Dialog {...modalDialogProps(modal)}>…</Dialog>
 */
export function useModal(): ModalHandler {
  const handler = useNiceModal()
  const call = use(ModalCallContext)
  return useMemo<ModalHandler>(
    () => ({
      visible: handler.visible,
      hide: handler.hide,
      // `call` is missing in a modal opened without `showModal`.
      resolve: (value) => {
        call?.resolve(value)
        handler.resolve(value)
      },
      reject: (reason) => {
        call?.reject(reason)
        handler.reject(reason)
      },
      remove: () => {
        call?.resolve()
        handler.remove()
      },
    }),
    [handler, call],
  )
}

/** Mounted once by `RavandProvider`. */
export const ModalProvider: ComponentType<{ children?: ReactNode }> = Provider

/**
 * Binds a shadcn `Dialog`, `AlertDialog`, `Sheet` or `Drawer` to a `createModal` modal: open
 * while visible, `hide()` when the user closes it, unmounted after the close animation so the
 * next `showModal` starts fresh (and this one's promise settles with `undefined` if the modal gave
 * no result).
 *
 * @example
 * const modal = useModal()
 * <Dialog {...modalDialogProps(modal)}>
 *   <DialogContent>…</DialogContent>
 * </Dialog>
 */
export function modalDialogProps(modal: ModalHandler) {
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
