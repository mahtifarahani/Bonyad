import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import { formatDate, formatMoney } from '@bonyad/ui/lib/persian'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { orderQuery } from '../../api'
import { ORDER_STATUS_LABELS, ORDER_STATUS_VARIANTS } from '../../constants'

const route = getRouteApi('/(app)/orders/$id/')

/** The summary tab: the order's main facts. */
export function OrderSummary() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const facts = [
    [
      'کد سفارش',
      <span key="code" dir="ltr">
        {order.code}
      </span>,
    ],
    ['مشتری', order.customer],
    [
      'وضعیت',
      <Badge key="status" variant={ORDER_STATUS_VARIANTS[order.status]}>
        {ORDER_STATUS_LABELS[order.status]}
      </Badge>,
    ],
    ['مبلغ', formatMoney(order.total)],
    ['تاریخ ثبت', formatDate(order.createdAt)],
    ...(order.note ? [['دلیل لغو', order.note] as const] : []),
  ] as const
  return (
    <Card>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          {facts.map(([term, detail]) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">{term}</dt>
              <dd className="font-medium">{detail}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
