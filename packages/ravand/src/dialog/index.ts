'use client'

// @bonyad/ravand/dialog — modals opened from code, ConfirmButton and FormDialog, on shadcn's
// Dialog, AlertDialog and Drawer.
export {
  ConfirmButton,
  type ConfirmButtonProps,
} from './ConfirmButton/ConfirmButton'
export { FormDialog, type FormDialogProps } from './FormDialog/FormDialog'
export { FormActionsTarget } from './FormDialog/formActionsTarget'
export {
  createModal,
  hideModal,
  type ModalComponent,
  modalDialogProps,
  type ModalHandler,
  ModalHotkeysScope,
  showModal,
  useModal,
} from './modal/modal'
export { showConfirm, type ShowConfirmOptions } from './showConfirm/showConfirm'
