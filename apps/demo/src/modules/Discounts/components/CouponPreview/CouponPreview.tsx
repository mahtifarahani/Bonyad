import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { Separator } from '@bonyad/ui/separator'
import {
  IconCalendar,
  IconDiscount2,
  IconTag,
  IconUserCheck,
  IconUsers,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { DISCOUNT_CATEGORY_LABELS } from '../../constants'
import { getDiscountsMessages } from '../../messages'
import type { DiscountFormValues } from '../../schemas'

export interface CouponPreviewProps {
  values: DiscountFormValues
  productLabel?: string
}

export function CouponPreview({ values, productLabel }: CouponPreviewProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = getDiscountsMessages(locale).preview
  const categoryLabels = DISCOUNT_CATEGORY_LABELS[locale]

  const formattedValue =
    values.type === 'percent'
      ? strings.formatNumber((values.percentValue || 0) / 100, {
          style: 'percent',
        })
      : strings.formatMoney(values.fixedValue ?? 0)

  const codeDisplay = values.code.trim().toUpperCase() || t.emptyCode
  const hasPeriod = Boolean(values.period?.from && values.period?.to)

  return (
    <Card className={cn(!values.enabled && 'opacity-75')}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between gap-2 text-sm">
          <span>{t.heading}</span>
          <Badge
            variant="secondary"
            color={values.enabled ? 'success' : 'warning'}
          >
            {values.enabled ? t.badge : t.disabledNote}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-dashed border-primary/40 bg-gradient-to-br from-primary/10 via-card to-card">
          {/* Top hero band */}
          <div className="flex flex-col gap-2 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <IconDiscount2 className="size-5" aria-hidden />
              </span>
              <span
                dir="ltr"
                className="rounded-lg border border-primary/30 bg-card px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-primary"
              >
                {codeDisplay}
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                {formattedValue}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {t.offSuffix}
              </span>
            </div>
            <p className="text-sm font-medium text-foreground">
              {values.title.trim() || t.emptyTitle}
            </p>
            {values.description.trim() && (
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {values.description.trim()}
              </p>
            )}
          </div>

          <Separator className="border-dashed" />

          {/* Bottom conditions */}
          <div className="flex flex-col gap-2.5 bg-muted/25 p-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <IconCalendar className="size-4 shrink-0" aria-hidden />
              <span className="tabular-nums">
                {hasPeriod
                  ? `${t.periodPrefix} ${strings.formatDate(values.period!.from)} — ${strings.formatDate(values.period!.to!)}`
                  : t.noPeriod}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <IconUsers className="size-4 shrink-0" aria-hidden />
              <span className="tabular-nums">
                {values.usageLimit
                  ? t.limitUses(strings.formatNumber(values.usageLimit))
                  : t.unlimitedUses}
              </span>
            </div>

            {values.onePerCustomer && (
              <div className="flex items-center gap-2 text-foreground">
                <IconUserCheck
                  className="size-4 shrink-0 text-primary"
                  aria-hidden
                />
                <span>{t.onePerCustomer}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <IconTag className="size-3.5 shrink-0" aria-hidden />
              {values.categories.length === 0 && !productLabel ? (
                <Badge variant="outline" className="h-5 text-[11px]">
                  {t.allStore}
                </Badge>
              ) : (
                <>
                  {values.categories.map((cat) => (
                    <Badge
                      key={cat}
                      variant="secondary"
                      className="h-5 text-[11px]"
                    >
                      {categoryLabels[cat]}
                    </Badge>
                  ))}
                  {productLabel && (
                    <Badge
                      variant="secondary"
                      color="info"
                      className="h-5 max-w-full truncate text-[11px]"
                    >
                      {productLabel}
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
