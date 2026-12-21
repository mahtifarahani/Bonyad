import { createFileRoute } from '@tanstack/react-router'

import { OrderEditPage } from '@/modules/Orders/EditPage'

// A tab only users who may edit see; guard() also denies the URL to the others.
export const Route = createFileRoute('/(app)/orders/$id/edit')({
  staticData: {
    title: 'ویرایش',
    tab: { order: 3 },
    permission: 'orders.write',
  },
  component: OrderEditPage,
})
