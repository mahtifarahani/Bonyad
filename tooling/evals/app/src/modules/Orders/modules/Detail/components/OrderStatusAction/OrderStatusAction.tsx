import { useCan } from '@bonyad/ravand/router'
import { Button } from '@bonyad/ui/button'
import { IconCreditCard, IconTruckDelivery } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { updateOrderStatus } from '../../../../api'
import { NEXT_ORDER_STATUS } from '../../../../constants'
import { useOrdersMessages } from '../../../../messages'
import type { Order } from '../../../../types'

const ICONS = { pending: IconCreditCard, paid: IconTruckDelivery } as const

/** Advances an order one step (pending → paid → shipped); nothing for shipped or cancelled orders. */
export function OrderStatusAction({ order }: { order: Order }) {
  const can = useCan()
  const { t } = useOrdersMessages()
  const update = useMutation(updateOrderStatus(order.id))
  const next = NEXT_ORDER_STATUS[order.status]
  if (!next || !can('orders.write')) return null

  const Icon = ICONS[order.status as keyof typeof ICONS]
  return (
    <Button
      disabled={update.isPending}
      onClick={() => update.mutate({ status: next })}
    >
      <Icon data-icon="inline-start" />
      {t.transitions[order.status as keyof typeof t.transitions]}
    </Button>
  )
}
