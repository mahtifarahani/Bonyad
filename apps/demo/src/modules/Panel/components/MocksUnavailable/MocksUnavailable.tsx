import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { IconPlugConnectedX } from '@tabler/icons-react'

import { getLocale, pick } from '../../i18n'

/** Instead of the panel, when the browser refuses the service worker that plays the API. */
export function MocksUnavailable() {
  const locale = getLocale()
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconPlugConnectedX aria-hidden />
          </EmptyMedia>
          <EmptyTitle>
            <h1>
              {pick(locale, {
                fa: 'دمو در این مرورگر باز نمی‌شود',
                en: 'The demo can’t start in this browser',
              })}
            </h1>
          </EmptyTitle>
          <EmptyDescription>
            {pick(locale, {
              fa: 'دادهٔ دمو با یک سرویس‌ورکر داخل مرورگر ساخته می‌شود و این پنجره اجازهٔ آن را نمی‌دهد. صفحه را در پنجرهٔ معمولی کروم، فایرفاکس یا سافاری باز کنید.',
              en: 'Its data comes from a service worker inside the browser, and this window doesn’t allow one. Open the page in a normal Chrome, Firefox or Safari window.',
            })}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => window.location.reload()}>
            {pick(locale, { fa: 'تلاش دوباره', en: 'Try again' })}
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  )
}
