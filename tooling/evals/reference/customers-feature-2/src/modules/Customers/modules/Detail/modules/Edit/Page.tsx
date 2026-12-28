import { Card, CardContent } from '@bonyad/ui/card'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { customerQuery } from '../../../../api'
import { CustomerForm } from '../../../../components/CustomerForm'

const route = getRouteApi('/(app)/customers/$id/edit')

/** The edit tab: the form in a card (the page around it is the TabLayout's). */
export function CustomerEditPage() {
  const { id } = route.useParams()
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  const navigate = useNavigate()
  const back = () => navigate({ to: '/customers/$id', params: { id } })

  return (
    <Card>
      <CardContent>
        <CustomerForm customer={customer} onSuccess={back} onCancel={back} />
      </CardContent>
    </Card>
  )
}
