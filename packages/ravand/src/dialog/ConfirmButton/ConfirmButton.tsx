import { type ComponentProps, type ReactNode, useState } from 'react'

import { Alert, AlertDescription } from '@bonyad/ui/alert'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@bonyad/ui/alert-dialog'
import { Button } from '@bonyad/ui/button'
import { Spinner } from '@bonyad/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { markErrorHandled, useErrors, useRavandStrings } from '../../app'
import { agentConfirmText } from '../../app/agentParts'
import { ModalHotkeysScope } from '../modal/modal'

export type ConfirmButtonProps = Omit<
  ComponentProps<typeof Button>,
  'onClick' | 'title'
> & {
  /** The dialog's title. */
  title: ReactNode
  /** The question under the title. */
  description?: ReactNode
  /** Extra content inside the dialog, under the description (e.g. a summary of what changes). */
  details?: ReactNode
  /** Confirm button text. @default «تأیید» / "Confirm" */
  confirmLabel?: string
  /** `destructive` for deletes. @default 'default' */
  confirmVariant?: 'default' | 'destructive'
  /** The confirm button's colour, e.g. `success` to approve. @default the variant's own */
  confirmColor?: ComponentProps<typeof Button>['color']
  /**
   * Tooltip label for icon-only trigger buttons (e.g. inside `RowActions`). When a string is
   * passed and `aria-label` is omitted, it is also used as the button's `aria-label`.
   */
  tooltip?: ReactNode
  /**
   * The action. The dialog shows a pending state until it settles, closes when it resolves, and
   * shows the error (through the app's errors adapter) when it throws.
   */
  onConfirm: () => unknown
}

/**
 * A button that asks first (shadcn `AlertDialog`), then runs an async action: pending while it
 * runs, the failure shown inside the dialog (and not toasted again by `createQueryClient`),
 * closed on success. While it is open the page's keyboard shortcuts pause. Other props go to the
 * trigger `Button`.
 *
 * @example
 * const remove = useMutation(removeOrder())
 * <ConfirmButton
 *   variant="ghost"
 *   title="حذف سفارش"
 *   description={`سفارش ${order.code} حذف شود؟`}
 *   confirmVariant="destructive"
 *   onConfirm={() => remove.mutateAsync(order.id)}
 * >
 *   حذف
 * </ConfirmButton>
 */
export function ConfirmButton({
  title,
  description,
  details,
  confirmLabel,
  confirmVariant = 'default',
  confirmColor,
  tooltip,
  onConfirm,
  ...props
}: ConfirmButtonProps) {
  const t = useRavandStrings()
  const errors = useErrors()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()

  const run = async () => {
    setPending(true)
    setError(undefined)
    try {
      await onConfirm()
      setOpen(false)
    } catch (caught) {
      // Shown inside the dialog, so createQueryClient doesn't toast it too.
      markErrorHandled(caught)
      setError(errors.toMessage(caught))
    } finally {
      setPending(false)
    }
  }

  const ariaLabel =
    props['aria-label'] ?? (typeof tooltip === 'string' ? tooltip : undefined)
  const trigger = (
    <AlertDialogTrigger
      render={<Button type="button" {...props} aria-label={ariaLabel} />}
    />
  )

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setOpen(next)
        if (next) setError(undefined)
      }}
    >
      {tooltip ? (
        <Tooltip>
          <TooltipTrigger render={trigger} />
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <AlertDialogContent>
        <ModalHotkeysScope>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && (
              <AlertDialogDescription>{description}</AlertDialogDescription>
            )}
          </AlertDialogHeader>
          {details}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{t.cancel}</AlertDialogCancel>
            <Button
              variant={confirmVariant}
              color={confirmColor}
              // An assistant may open this dialog; only a person answers it.
              data-agent-confirm={agentConfirmText(title, description)}
              aria-busy={pending || undefined}
              disabled={pending}
              focusableWhenDisabled
              onClick={() => void run()}
            >
              {pending && <Spinner aria-hidden data-icon="inline-start" />}
              {confirmLabel ?? t.confirm}
            </Button>
          </AlertDialogFooter>
        </ModalHotkeysScope>
      </AlertDialogContent>
    </AlertDialog>
  )
}
