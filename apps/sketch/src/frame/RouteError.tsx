import { useNavigate } from '@tanstack/react-router'

import { EmptyState } from '@/components/EmptyState/EmptyState'

export function RouteError() {
  return (
    <EmptyState
      title="مشکلی در نمایش این صفحه پیش آمد."
      tone="error"
      action={{
        label: 'بارگذاری دوباره',
        variant: 'default',
        onClick: () => window.location.reload(),
      }}
    />
  )
}

export function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-full items-center justify-center">
      <EmptyState
        title="این صفحه پیدا نشد."
        action={{
          label: 'رفتن به صفحهٔ شروع',
          variant: 'default',
          onClick: () => navigate({ to: '/' }),
        }}
      />
    </div>
  )
}
