import { createFileRoute } from '@tanstack/react-router'

// The orders section: its title heads every orders breadcrumb; its permission covers every page.
export const Route = createFileRoute('/(app)/orders')({
  staticData: { title: 'سفارش‌ها', permission: 'orders.read' },
})
