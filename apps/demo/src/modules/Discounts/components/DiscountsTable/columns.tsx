import { useRavandStrings } from '@bonyad/ravand/app'
import { actionsColumn, createAppColumnHelper } from '@bonyad/ravand/table'
import { Meter } from '@bonyad/ui/meter'
import { Truncate } from '@bonyad/ui/truncate'
import { Link } from '@tanstack/react-router'

import type { Locale } from '@/modules/Panel/i18n'

import { DISCOUNT_STATUS_COLORS, DISCOUNT_STATUS_LABELS } from '../../constants'
import { getDiscountsMessages } from '../../messages'
import type { Discount } from '../../types'
import { CopyCodeButton } from '../CopyCodeButton'
import { DiscountRowActions } from '../DiscountRowActions'
import { DiscountToggleSwitch } from '../DiscountToggleSwitch'

const col = createAppColumnHelper<Discount>()

function DiscountValueCell({ discount }: { discount: Discount }) {
  const { formatMoney, formatNumber } = useRavandStrings()
  return (
    <span className="font-medium tabular-nums">
      {discount.type === 'percent'
        ? formatNumber(discount.value / 100, { style: 'percent' })
        : formatMoney(discount.value)}
    </span>
  )
}

function DiscountUsageCell({
  discount,
  locale,
}: {
  discount: Discount
  locale: Locale
}) {
  const { formatNumber } = useRavandStrings()
  const t = getDiscountsMessages(locale).columns
  if (discount.usageLimit === null) {
    return (
      <span className="text-xs text-muted-foreground tabular-nums">
        {t.unlimited(formatNumber(discount.usedCount))}
      </span>
    )
  }
  // Orange, then red, near the limit. It only matters while people can still use the code.
  const runningOut =
    discount.status === 'active' &&
    discount.usedCount >= discount.usageLimit * 0.7
  const pct = Math.min(
    100,
    Math.round((discount.usedCount / Math.max(1, discount.usageLimit)) * 100),
  )
  return (
    <div className="flex w-36 flex-col gap-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          {t.usageOf(
            formatNumber(discount.usedCount),
            formatNumber(discount.usageLimit),
          )}
        </span>
        <span>{formatNumber(pct / 100, { style: 'percent' })}</span>
      </div>
      <Meter
        aria-label={t.usage}
        value={discount.usedCount}
        max={discount.usageLimit}
        low={discount.usageLimit * 0.7}
        high={discount.usageLimit * 0.9}
        optimum={0}
        color={runningOut ? undefined : 'primary'}
      />
    </div>
  )
}

function DiscountWindowCell({ discount }: { discount: Discount }) {
  const { formatDate } = useRavandStrings()
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      {formatDate(discount.startsAt)} — {formatDate(discount.endsAt)}
    </span>
  )
}

export function getDiscountColumns(locale: Locale) {
  const t = getDiscountsMessages(locale).columns

  return col.columns([
    col.accessor('code', {
      header: t.code,
      cell: ({ row }) => {
        const discount = row.original
        const title = locale === 'en' ? discount.titleEn : discount.titleFa
        return (
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1">
              <Link
                to="/discounts/$id/edit"
                params={{ id: discount.id }}
                dir="ltr"
                className="font-mono text-sm font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
              >
                {discount.code}
              </Link>
              <CopyCodeButton code={discount.code} />
            </div>
            <div className="max-w-48 text-xs text-muted-foreground">
              <Truncate>{title}</Truncate>
            </div>
          </div>
        )
      },
      meta: { card: 'title' },
    }),
    col.accessor('value', {
      header: t.value,
      cell: ({ row }) => <DiscountValueCell discount={row.original} />,
    }),
    col.accessor('status', {
      header: t.status,
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={DISCOUNT_STATUS_LABELS[locale]}
          colors={DISCOUNT_STATUS_COLORS}
        />
      ),
      meta: { card: 'badge' },
    }),
    col.accessor('usedCount', {
      header: t.usage,
      cell: ({ row }) => (
        <DiscountUsageCell discount={row.original} locale={locale} />
      ),
    }),
    col.accessor('endsAt', {
      header: t.window,
      cell: ({ row }) => <DiscountWindowCell discount={row.original} />,
      meta: { card: 'subtitle' },
    }),
    col.accessor('enabled', {
      header: t.active,
      enableSorting: false,
      cell: ({ row }) => <DiscountToggleSwitch discount={row.original} />,
    }),
    actionsColumn<Discount>(
      (discount) => <DiscountRowActions discount={discount} />,
      { label: t.actions },
    ),
  ])
}
