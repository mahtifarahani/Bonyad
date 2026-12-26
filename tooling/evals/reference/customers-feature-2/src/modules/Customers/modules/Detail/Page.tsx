import { TabLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { customerQuery } from '../../api'

const route = getRouteApi('/(app)/customers/$id')

/** The item page: its name as the title, and a tab per child route with `staticData.tab`. */
export function CustomerDetailPage() {
  const { id } = route.useParams()
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  return <TabLayout title={customer.name} />
}
