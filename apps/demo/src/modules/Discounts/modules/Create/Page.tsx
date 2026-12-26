import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { DiscountForm } from '../../components/DiscountForm'
import { getDiscountsMessages } from '../../messages'

export function DiscountCreatePage() {
  const { locale } = useDemoLocale()
  const t = getDiscountsMessages(locale).form
  const navigate = useNavigate()

  return (
    <PageLayout width="wide" description={t.createDescription}>
      <DiscountForm onSuccess={() => void navigate({ to: '/discounts' })} />
    </PageLayout>
  )
}
