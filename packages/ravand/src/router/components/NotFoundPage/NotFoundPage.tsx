import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { IconError404 } from '@tabler/icons-react'

/**
 * Router default not-found page (shadcn `Empty`).
 *
 * @example
 * createRouter({ routeTree, context, defaultNotFoundComponent: NotFoundPage })
 */
export function NotFoundPage() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconError404 />
        </EmptyMedia>
        <EmptyTitle>
          <h1>صفحه پیدا نشد</h1>
        </EmptyTitle>
        <EmptyDescription>
          آدرس را بررسی کنید یا از منو صفحهٔ دیگری را باز کنید.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
