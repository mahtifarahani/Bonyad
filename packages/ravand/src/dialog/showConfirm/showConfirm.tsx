import type { ComponentProps, ReactNode } from 'react'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@bonyad/ui/alert-dialog'
import { Button } from '@bonyad/ui/button'

import { useRavandStrings } from '../../app'
import { agentConfirmText } from '../../app/agentParts'
import {
  createModal,
  modalDialogProps,
  showModal,
  useModal,
} from '../modal/modal'

export interface ShowConfirmOptions {
  title: ReactNode
  description?: ReactNode
  /** @default «تأیید» / "Confirm" */
  confirmLabel?: string
  /** @default «انصراف» / "Cancel" */
  cancelLabel?: string
  /** `destructive` for deletes and discards. @default 'default' */
  confirmVariant?: 'default' | 'destructive'
  /** The confirm button's colour, e.g. `success` to approve. @default the variant's own */
  confirmColor?: ComponentProps<typeof Button>['color']
}

const ConfirmDialog = createModal(
  ({
    title,
    description,
    confirmLabel,
    cancelLabel,
    confirmVariant = 'default',
    confirmColor,
  }: ShowConfirmOptions) => {
    const t = useRavandStrings()
    const modal = useModal()
    const answer = (value: boolean) => {
      modal.resolve(value)
      void modal.hide()
    }
    return (
      <AlertDialog
        {...modalDialogProps(modal)}
        onOpenChange={(open) => {
          if (!open) answer(false)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && (
              <AlertDialogDescription>{description}</AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{cancelLabel ?? t.cancel}</AlertDialogCancel>
            <Button
              variant={confirmVariant}
              color={confirmColor}
              data-agent-confirm={agentConfirmText(title, description)}
              onClick={() => answer(true)}
            >
              {confirmLabel ?? t.confirm}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  },
)

/**
 * Asks a yes/no question in a shadcn `AlertDialog` and resolves `true` when the user confirms,
 * `false` when they cancel or close it. Needs `RavandProvider`. For a button that confirms and
 * then runs an action, use `ConfirmButton`.
 *
 * @example
 * if (await showConfirm({ title: 'خروج بدون ذخیره؟', confirmVariant: 'destructive' })) {
 *   navigate({ to: '/orders' })
 * }
 */
export function showConfirm(options: ShowConfirmOptions): Promise<boolean> {
  return showModal(ConfirmDialog, options) as Promise<boolean>
}
