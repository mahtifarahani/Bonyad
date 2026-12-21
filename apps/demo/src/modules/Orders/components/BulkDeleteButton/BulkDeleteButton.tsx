import { ConfirmButton } from '@bonyad/ravand/dialog'
import { toPersianDigits } from '@bonyad/ui/lib/persian'
import { IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { removeOrders } from '../../api'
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
  return (
    <ConfirmButton
      variant="destructive"
      size="sm"
      title="حذف گروهی"
      description={`${toPersianDigits(orders.length)} سفارش حذف شود؟`}
      details={
        <p className="text-sm text-muted-foreground" dir="ltr">
          {orders.map((order) => order.code).join('، ')}
        </p>
      }
      confirmLabel="حذف همه"
      confirmVariant="destructive"
      onConfirm={async () => {
        await remove.mutateAsync(orders.map((order) => order.id))
        onDone()
      }}
    >
      <IconTrash data-icon="inline-start" />
      حذف
    </ConfirmButton>
  )
}
