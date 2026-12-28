import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from '../../messages'
import { readableTextOn } from '../../utils/readableTextOn'

/** The top of an email to a customer, in the shop's own colour. */
export function BrandPreview({
  color,
  storeName,
}: {
  color: string
  storeName: string
}) {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="text-sm font-medium">{t.brandPreview}</figcaption>
      <div className="overflow-hidden rounded-lg border bg-card text-sm shadow-xs">
        {/* The shop's data, not the panel's theme, so not a token. */}
        <p
          className="truncate px-4 py-3 text-base font-semibold"
          style={{ backgroundColor: color, color: readableTextOn(color) }}
        >
          {storeName}
        </p>
        <div className="flex flex-col items-start gap-3 p-4">
          <p className="text-muted-foreground">{t.brandPreviewText}</p>
          <span
            className="rounded-md px-3 py-1.5 text-xs font-medium"
            style={{ backgroundColor: color, color: readableTextOn(color) }}
          >
            {t.brandPreviewAction}
          </span>
        </div>
      </div>
    </figure>
  )
}
