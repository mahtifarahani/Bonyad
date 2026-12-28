import { Card, CardContent } from '@bonyad/ui/card'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { orderQuery } from '../../../../api'
import { OrderForm } from '../../../../components/OrderForm'

const route = getRouteApi('/(app)/orders/$id/edit')

/** The edit tab: the form in a card (the page around it is the TabLayout's). */
export function OrderEditPage() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const navigate = useNavigate()
  const backToOrder = () => navigate({ to: '/orders/$id', params: { id } })

  return (
    <Card>
      <CardContent>
        <OrderForm
          order={order}
          onSuccess={backToOrder}
          onCancel={backToOrder}
        />
      </CardContent>
    </Card>
  )
}
