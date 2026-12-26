import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { orderQuery } from '../../../../api'
import { OrderForm } from '../../../../components/OrderForm'

const route = getRouteApi('/(app)/orders/$id/edit')

/** The edit tab: only the form (the order page around it is the TabLayout's). */
export function OrderEditPage() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const navigate = useNavigate()
  const backToOrder = () => navigate({ to: '/orders/$id', params: { id } })

  return (
    <OrderForm order={order} onSuccess={backToOrder} onCancel={backToOrder} />
  )
}
