import { RecordPager, TabLayout, useRecordPager } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { orderQuery, ordersQuery } from '../../api'
import { useOrdersMessages } from '../../messages'
import { OrderStatusAction } from './components/OrderStatusAction'

const route = getRouteApi('/(app)/orders/$id')

/** The order page: its code as the title, previous/next pager from the list, and a tab per child route. */
export function OrderDetailPage() {
  const { id } = route.useParams()
  const navigate = route.useNavigate()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const { locale, t } = useOrdersMessages()
  const pager = useRecordPager({
    list: 'orders',
    query: ordersQuery,
    isCurrent: (item) => item.id === id,
    onOpen: (item) =>
      void navigate({
        to: '/orders/$id',
        params: { id: item.id },
        replace: true,
      }),
  })
  return (
    <TabLayout
      title={t.detail.title(order.code)}
      description={
        locale === 'en' ? (order.customerEn ?? order.customer) : order.customer
      }
      pager={
        <RecordPager {...pager} record={locale === 'en' ? 'order' : 'سفارش'} />
      }
      actions={<OrderStatusAction order={order} />}
    />
  )
}
