import { createFileRoute } from '@tanstack/react-router'

// The customers section: its title heads every breadcrumb below; its permission covers every page.
export const Route = createFileRoute('/(app)/customers')({
  staticData: { title: 'مشتری‌ها', permission: 'customers.read' },
})
