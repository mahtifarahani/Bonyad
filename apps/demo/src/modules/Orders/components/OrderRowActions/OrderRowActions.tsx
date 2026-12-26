import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { RowAction } from '@bonyad/ravand/table'
import { IconEye, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { removeOrder } from '../../api'
import { useOrdersMessages } from '../../messages'
import type { Order } from '../../types'

/** The row's actions: open the order, and delete it after a confirmation. */
export function OrderRowActions({ order }: { order: Order }) {
  const can = useCan()
  const { t } = useOrdersMessages()
  const remove = useMutation(removeOrder())
  return (
    <>
      <RowAction
        label={t.rowActions.view(order.code)}
        render={<Link to="/orders/$id" params={{ id: order.id }} />}
      >
        <IconEye />
      </RowAction>
      {can('orders.write') && (
        <ConfirmButton
          variant="ghost"
          size="icon-sm"
          color="destructive"
          tooltip={t.rowActions.remove(order.code)}
          title={t.rowActions.removeTitle}
          description={t.rowActions.removeDescription(order.code)}
          confirmLabel={t.rowActions.removeConfirm}
          confirmVariant="destructive"
          onConfirm={() => remove.mutateAsync(order.id)}
        >
          <IconTrash />
        </ConfirmButton>
      )}
    </>
  )
}
