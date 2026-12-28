import { PageLayout } from '@bonyad/ravand/layouts'
import { Card, CardContent } from '@bonyad/ui/card'
import { useNavigate } from '@tanstack/react-router'

import { OrderForm } from '../../components/OrderForm'

export function OrderCreatePage() {
  const navigate = useNavigate()
  const backToList = () => navigate({ to: '/orders' })

  return (
    <PageLayout width="wide">
      <Card>
        <CardContent>
          <OrderForm onSuccess={backToList} onCancel={backToList} />
        </CardContent>
      </Card>
    </PageLayout>
  )
}
