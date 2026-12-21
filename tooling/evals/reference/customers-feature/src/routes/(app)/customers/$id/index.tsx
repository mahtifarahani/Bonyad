import { createFileRoute } from '@tanstack/react-router'

import { CustomerSummary } from '@/modules/Customers/components/CustomerSummary/CustomerSummary'

export const Route = createFileRoute('/(app)/customers/$id/')({
  staticData: { title: 'خلاصه', tab: { order: 1 } },
  component: CustomerSummary,
})
