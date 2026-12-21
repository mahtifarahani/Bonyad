import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/invoices')({
  staticData: { title: 'صورتحساب‌ها' },
})
