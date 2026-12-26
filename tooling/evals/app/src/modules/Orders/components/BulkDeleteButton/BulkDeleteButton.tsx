import { useRavandStrings } from '@bonyad/ravand/app'
import { ConfirmButton } from '@bonyad/ravand/dialog'
import { IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { removeOrders } from '../../api'
import { useOrdersMessages } from '../../messages'
import type { Order } from '../../types'

/** Deletes the selected orders after a confirmation; `onDone` clears the selection. */
export function BulkDeleteButton({
  orders,
  onDone,
}: {
  orders: Order[]
  onDone: () => void
}) {
  const remove = useMutation(removeOrders())
  const { formatNumber } = useRavandStrings()
  const { t } = useOrdersMessages()
  return (
    <ConfirmButton
      variant="destructive"
      size="sm"
      title={t.bulk.title}
      description={t.bulk.description(formatNumber(orders.length))}
      details={
        <p className="text-sm text-muted-foreground" dir="ltr">
          {orders.map((order) => order.code).join(t.bulk.separator)}
        </p>
      }
      confirmLabel={t.bulk.confirm}
      confirmVariant="destructive"
      onConfirm={async () => {
        await remove.mutateAsync(orders.map((order) => order.id))
        onDone()
      }}
    >
      <IconTrash data-icon="inline-start" />
      {t.bulk.trigger}
    </ConfirmButton>
  )
}
