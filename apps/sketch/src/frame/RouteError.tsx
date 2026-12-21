import { useNavigate } from '@tanstack/react-router'

import { EmptyState } from '@/components/EmptyState/EmptyState'
import { tx } from '@/lib/i18n'

export function RouteError() {
  return (
    <EmptyState
      title={tx(
        'مشکلی در نمایش این صفحه پیش آمد.',
        'Something went wrong showing this page.',
      )}
      tone="error"
      action={{
        label: tx('بارگذاری دوباره', 'Reload'),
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
        title={tx('این صفحه پیدا نشد.', 'Page not found.')}
        action={{
          label: tx('رفتن به صفحهٔ شروع', 'Go to the start page'),
          variant: 'default',
          onClick: () => navigate({ to: '/' }),
        }}
      />
    </div>
  )
}
