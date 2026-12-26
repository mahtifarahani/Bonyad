import { useId, useState } from 'react'

import { createModal, ModalHotkeysScope, useModal } from '@bonyad/ravand/dialog'
import { Alert, AlertDescription } from '@bonyad/ui/alert'
import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@bonyad/ui/dialog'
import { Label } from '@bonyad/ui/label'
import { Spinner } from '@bonyad/ui/spinner'
import { Textarea } from '@bonyad/ui/textarea'
import { useMutation } from '@tanstack/react-query'

import { updateOrderStatus } from '../../api'
import { useOrdersMessages } from '../../messages'
import type { Order } from '../../types'

interface CancelOrderDialogProps {
  order: Order
}

/** Asks for a cancellation reason before moving an order to `cancelled`. */
export const CancelOrderDialog = createModal<CancelOrderDialogProps>(
  ({ order }) => {
    const modal = useModal()
    const { t } = useOrdersMessages()
    const reasonId = useId()
    const [reason, setReason] = useState('')
    const [error, setError] = useState<string>()
    const update = useMutation(updateOrderStatus(order.id))

    const submit = async () => {
      const trimmed = reason.trim()
      if (!trimmed) {
        setError(t.validation.note)
        return
      }
      setError(undefined)
      await update.mutateAsync({ status: 'cancelled', note: trimmed })
      void modal.hide()
    }

    return (
      <Dialog
        open={modal.visible}
        onOpenChange={(open) => {
          if (!open && !update.isPending) void modal.hide()
        }}
      >
        <DialogContent>
          <ModalHotkeysScope>
            <DialogHeader>
              <DialogTitle>{t.detail.cancelTitle}</DialogTitle>
              <DialogDescription>
                {t.detail.cancelDescription(order.code)}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2 py-2">
              <Label htmlFor={reasonId}>{t.fields.note}</Label>
              <Textarea
                id={reasonId}
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value)
                  if (error) setError(undefined)
                }}
                placeholder={t.detail.cancelReasonPlaceholder}
                aria-invalid={Boolean(error) || undefined}
                rows={3}
              />
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={update.isPending}
                onClick={() => void modal.hide()}
              >
                {t.form.cancel}
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={update.isPending}
                aria-busy={update.isPending || undefined}
                onClick={() => void submit()}
              >
                {update.isPending && (
                  <Spinner aria-hidden data-icon="inline-start" />
                )}
                {t.detail.cancelConfirm}
              </Button>
            </DialogFooter>
          </ModalHotkeysScope>
        </DialogContent>
      </Dialog>
    )
  },
)
