import { showModal } from '@bonyad/ravand/dialog'
import { RecordPager, TabLayout, useRecordPager } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { Button } from '@bonyad/ui/button'
import { IconPencil } from '@tabler/icons-react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { customerQuery, customersQuery } from '../../api'
import { CustomerDialog } from '../../components/CustomerDialog'
import { customerName, customerText } from '../../messages'

const route = getRouteApi('/(app)/customers/$id')

/** The customer page: the name as the title, previous/next pager from the list, an edit button, and tabs. */
export function CustomerDetailPage() {
  const { id } = route.useParams()
  const navigate = route.useNavigate()
  const can = useCan()
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  const pager = useRecordPager({
    list: 'customers',
    query: customersQuery,
    isCurrent: (item) => item.id === id,
    onOpen: (item) =>
      void navigate({
        to: '/customers/$id',
        params: { id: item.id },
        replace: true,
      }),
  })
  return (
    <TabLayout
      title={customerName(customer, locale)}
      description={<span dir="ltr">{customer.email}</span>}
      pager={
        <RecordPager
          {...pager}
          record={locale === 'en' ? 'customer' : 'مشتری'}
        />
      }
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
