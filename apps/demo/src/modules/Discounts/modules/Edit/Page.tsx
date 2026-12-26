import { PageLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { discountQuery } from '../../api'
import { DiscountForm } from '../../components/DiscountForm'
import { getDiscountsMessages } from '../../messages'

const route = getRouteApi('/(app)/discounts/$id/edit')

export function DiscountEditPage() {
  const { id } = route.useParams()
  const { locale } = useDemoLocale()
  const t = getDiscountsMessages(locale).form
  const navigate = useNavigate()
  const { data: discount } = useSuspenseQuery(discountQuery(id))

  return (
    <PageLayout
      width="wide"
      title={<span dir="ltr">{discount.code}</span>}
      description={t.editDescription}
    >
      <DiscountForm
        discount={discount}
        onSuccess={() => void navigate({ to: '/discounts' })}
      />
    </PageLayout>
  )
}
