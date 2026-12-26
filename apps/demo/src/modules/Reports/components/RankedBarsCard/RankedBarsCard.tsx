import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useReportsCopy } from '../../messages'
import { REPORT_RANK_BY, type ReportRankBy } from '../../schemas'
import type { TopCityItem, TopProductItem } from '../../types'

interface RankedBarsCardProps {
  rankBy: ReportRankBy
  onRankByChange: (next: ReportRankBy) => void
  topProducts: TopProductItem[]
  topCities: TopCityItem[]
  className?: string
}

/** Horizontal ranked bars for best-selling products or top cities by revenue. */
export function RankedBarsCard({
  rankBy,
  onRankByChange,
  topProducts,
  topCities,
  className,
}: RankedBarsCardProps) {
  const { locale } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useReportsCopy(locale)

  const items =
    rankBy === 'products'
      ? topProducts.map((product) => ({
          key: product.id,
          name: locale === 'en' ? product.nameEn : product.name,
          value: product.revenue,
          meta: `${t.formatNumber(product.units)} ${copy.ranking.unitsSuffix}`,
          productId: product.id,
        }))
      : topCities.map((city) => ({
          key: city.city,
          name: locale === 'en' ? city.cityEn : city.city,
          value: city.revenue,
          meta: `${t.formatNumber(city.orders)} ${copy.ranking.ordersSuffix}`,
          productId: undefined,
        }))

  const maxValue = items[0]?.value ?? 0

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{copy.ranking.title}</CardTitle>
        <CardDescription>{copy.ranking.description}</CardDescription>
        <CardAction>
          <ToggleGroup
            value={[rankBy]}
            variant="outline"
            size="sm"
            spacing={0}
            deselectable={false}
            aria-label={copy.ranking.modeLabel}
            onValueChange={(values) => {
              const next = values[0]
              if (next === 'products' || next === 'cities') {
                onRankByChange(next)
              }
            }}
          >
            {REPORT_RANK_BY.map((mode) => (
              <ToggleGroupItem key={mode} value={mode}>
                {copy.ranking.modes[mode]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {copy.ranking.empty}
          </p>
        ) : (
          <ol className="flex flex-col gap-3.5">
            {items.map((item, idx) => {
              const widthPct =
                maxValue > 0 ? Math.max(4, (item.value / maxValue) * 100) : 0
              return (
                <li key={item.key} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="w-5 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                        {t.formatNumber(idx + 1)}.
                      </span>
                      {item.productId ? (
                        <Link
                          to="/products"
                          search={{ product: item.productId }}
                          className="truncate font-medium underline-offset-4 hover:underline"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <span className="truncate font-medium">
                          {item.name}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums">
                      {t.formatMoney(item.value)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {item.meta}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
