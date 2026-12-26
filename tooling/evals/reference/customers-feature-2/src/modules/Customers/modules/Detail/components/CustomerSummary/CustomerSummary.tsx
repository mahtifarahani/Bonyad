import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import { formatDate } from '@bonyad/ui/lib/persian'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { customerQuery } from '../../../../api'
import {
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_VARIANTS,
} from '../../../../constants'

const route = getRouteApi('/(app)/customers/$id/')

/** The summary tab. */
export function CustomerSummary() {
  const { id } = route.useParams()
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  return (
    <Card>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">نام</dt>
            <dd className="font-medium">{customer.name}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">وضعیت</dt>
            <dd>
              <Badge variant={CUSTOMER_STATUS_VARIANTS[customer.status]}>
                {CUSTOMER_STATUS_LABELS[customer.status]}
              </Badge>
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">تاریخ ثبت</dt>
            <dd className="font-medium">{formatDate(customer.createdAt)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}
