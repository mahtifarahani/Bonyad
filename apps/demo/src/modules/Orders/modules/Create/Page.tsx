import { PageLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { nextOrderCodeQuery } from '../../api'
import { OrderForm } from '../../components/OrderForm'

export function OrderCreatePage() {
  const navigate = useNavigate()
  const { data } = useSuspenseQuery(nextOrderCodeQuery())
  const backToList = () => navigate({ to: '/orders' })

  return (
    <PageLayout width="wide">
      <OrderForm
        defaultCode={data.code}
        onSuccess={backToList}
        onCancel={backToList}
      />
    </PageLayout>
  )
}
