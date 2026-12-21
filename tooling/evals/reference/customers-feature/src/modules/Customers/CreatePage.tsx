import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'

import { CustomerForm } from './components/CustomerForm/CustomerForm'

export function CustomerCreatePage() {
  const navigate = useNavigate()
  const back = () => navigate({ to: '/customers' })

  return (
    <PageLayout>
      <CustomerForm onSuccess={back} onCancel={back} />
    </PageLayout>
  )
}
