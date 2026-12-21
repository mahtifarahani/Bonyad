import { showModal } from '@bonyad/ravand/dialog'
import { TabLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { Button } from '@bonyad/ui/button'
import { IconPencil } from '@tabler/icons-react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { customerQuery } from './api'
import { CustomerDialog } from './components/CustomerDialog/CustomerDialog'
import { customerName, customerText } from './messages'

const route = getRouteApi('/(app)/customers/$id')

/** The customer page: the name as the title, an edit button, and a tab per child route. */
export function CustomerDetailPage() {
  const { id } = route.useParams()
  const can = useCan()
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  return (
    <TabLayout
      title={customerName(customer, locale)}
      description={<span dir="ltr">{customer.email}</span>}
      actions={
        can('customers.write') && (
          <Button
            variant="outline"
            onClick={() => void showModal(CustomerDialog, { customer })}
          >
            <IconPencil data-icon="inline-start" />
            {t.edit}
          </Button>
        )
      }
    />
  )
}
