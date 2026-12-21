import { TabLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { orderQuery } from './api'
import { OrderStatusAction } from './components/OrderStatusAction/OrderStatusAction'
import { useOrdersMessages } from './messages'

const route = getRouteApi('/(app)/orders/$id')

/** The order page: its code as the title, and a tab per child route. */
export function OrderDetailPage() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const { locale, t } = useOrdersMessages()
  return (
    <TabLayout
      title={t.detail.title(order.code)}
      description={
        locale === 'en' ? (order.customerEn ?? order.customer) : order.customer
      }
      actions={<OrderStatusAction order={order} />}
    />
  )
}
