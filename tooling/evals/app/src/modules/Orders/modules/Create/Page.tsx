import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'

import { OrderForm } from '../../components/OrderForm'

export function OrderCreatePage() {
  const navigate = useNavigate()
  const backToList = () => navigate({ to: '/orders' })

  return (
    <PageLayout width="wide">
      <OrderForm onSuccess={backToList} onCancel={backToList} />
    </PageLayout>
  )
}
