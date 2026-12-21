import { buttonVariants } from '@bonyad/ui/button'
import { Link } from '@tanstack/react-router'

import { PageHeader } from '../components/PageHeader'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-4">
      <PageHeader title="Page not found">
        This page doesn&apos;t exist (any more).
      </PageHeader>
      <Link to="/" className={buttonVariants({ variant: 'outline' })}>
        Back home
      </Link>
    </div>
  )
}
