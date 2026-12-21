import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { buttonVariants } from '@bonyad/ui/button'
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
    <div className="flex justify-end gap-1">
      <Link
        to="/orders/$id"
        params={{ id: order.id }}
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        aria-label={t.rowActions.view(order.code)}
      >
        <IconEye />
      </Link>
      {can('orders.write') && (
        <ConfirmButton
          variant="ghost"
          size="icon-sm"
          aria-label={t.rowActions.remove(order.code)}
          title={t.rowActions.removeTitle}
          description={t.rowActions.removeDescription(order.code)}
          confirmLabel={t.rowActions.removeConfirm}
          confirmVariant="destructive"
          onConfirm={() => remove.mutateAsync(order.id)}
        >
          <IconTrash />
        </ConfirmButton>
      )}
    </div>
  )
}
