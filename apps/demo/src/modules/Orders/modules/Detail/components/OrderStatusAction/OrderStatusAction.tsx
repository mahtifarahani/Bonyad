import { useId, useState } from 'react'

import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { Button } from '@bonyad/ui/button'
import { Label } from '@bonyad/ui/label'
import { Textarea } from '@bonyad/ui/textarea'
import {
  IconBan,
  IconCreditCard,
  IconPrinter,
  IconTruckDelivery,
} from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { ApiError } from '@/modules/API/client'

import { updateOrderStatus } from '../../../../api'
import { NEXT_ORDER_STATUS } from '../../../../constants'
import { useOrdersMessages } from '../../../../messages'
import type { Order } from '../../../../types'

const ICONS = { pending: IconCreditCard, paid: IconTruckDelivery } as const

/** Order detail header actions: print, cancel with reason (`ConfirmButton`), and advance one step. */
export function OrderStatusAction({ order }: { order: Order }) {
  const can = useCan()
  const { t } = useOrdersMessages()
  const reasonId = useId()
  const [reason, setReason] = useState('')
  const update = useMutation(updateOrderStatus(order.id))
  const next = NEXT_ORDER_STATUS[order.status]
  const canWrite = can('orders.write')
  const canCancel =
    canWrite && order.status !== 'cancelled' && order.status !== 'shipped'
  const Icon = next ? ICONS[order.status as keyof typeof ICONS] : undefined

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button type="button" variant="outline" onClick={() => window.print()}>
        <IconPrinter data-icon="inline-start" aria-hidden />
        {t.detail.print}
      </Button>

      {canCancel && (
        <ConfirmButton
          variant="outline"
          color="destructive"
          title={t.detail.cancelTitle}
          description={t.detail.cancelDescription(order.code)}
          confirmLabel={t.detail.cancelConfirm}
          confirmVariant="destructive"
          details={
            <div className="flex flex-col gap-2">
              <Label htmlFor={reasonId}>{t.fields.note}</Label>
              <Textarea
                id={reasonId}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={t.detail.cancelReasonPlaceholder}
                rows={3}
              />
            </div>
          }
          onConfirm={async () => {
            const trimmed = reason.trim()
            if (!trimmed) throw new ApiError(t.validation.note, 422, null)
            await update.mutateAsync({ status: 'cancelled', note: trimmed })
            setReason('')
          }}
        >
          <IconBan data-icon="inline-start" aria-hidden />
          {t.detail.cancelAction}
        </ConfirmButton>
      )}

      {next && canWrite && Icon && (
        <Button
          disabled={update.isPending}
          onClick={() => update.mutate({ status: next })}
        >
          <Icon data-icon="inline-start" aria-hidden />
          {t.transitions[order.status as keyof typeof t.transitions]}
        </Button>
      )}
    </div>
  )
}
