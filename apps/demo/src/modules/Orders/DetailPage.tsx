import { TabLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { orderQuery } from './api'

const route = getRouteApi('/(app)/orders/$id')

/** The order page: its code as the title, and a tab per child route. */
export function OrderDetailPage() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  return (
    <TabLayout title={`سفارش ${order.code}`} description={order.customer} />
  )
}
