import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'

import { OrderForm } from './components/OrderForm/OrderForm'

export function OrderCreatePage() {
  const navigate = useNavigate()
  const backToList = () => navigate({ to: '/orders' })

  return (
    <PageLayout>
      <OrderForm onSuccess={backToList} onCancel={backToList} />
    </PageLayout>
  )
}
