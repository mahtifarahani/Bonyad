import { PageLayout } from '@bonyad/ravand/layouts'
import { Card, CardContent } from '@bonyad/ui/card'
import { useNavigate } from '@tanstack/react-router'

import { CustomerForm } from '../../components/CustomerForm'

export function CustomerCreatePage() {
  const navigate = useNavigate()
  const back = () => navigate({ to: '/customers' })

  return (
    <PageLayout>
      <Card>
        <CardContent>
          <CustomerForm onSuccess={back} onCancel={back} />
        </CardContent>
      </Card>
    </PageLayout>
  )
}
