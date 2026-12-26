import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Progress } from '@bonyad/ui/progress'
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
} from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { LowStockProductSummary } from '../../types'

interface LowStockCardProps {
  products: LowStockProductSummary[]
}

export function LowStockCard({ products }: LowStockCardProps) {
  const { locale, isRtl } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)
  const ArrowIcon = isRtl ? IconArrowLeft : IconArrowRight

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.lowStock.title}</CardTitle>
        <CardDescription>{copy.lowStock.description}</CardDescription>
        <CardAction>
          <Link
            to="/products"
            search={{ sort: 'stock' }}
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            {copy.lowStock.viewAll}
            <ArrowIcon data-icon="inline-end" aria-hidden="true" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="gap-4">
        {products.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {copy.lowStock.empty}
          </p>
        ) : (
          products.map((product) => {
            const productName = locale === 'en' ? product.nameEn : product.name
            const isOutOfStock = product.stock === 0
            const ratio = Math.min(
              100,
              Math.round(
                (product.stock / Math.max(1, product.lowStockThreshold)) * 100,
              ),
            )

            return (
              <Link
                key={product.id}
                to="/products"
                search={{ product: product.id }}
                className="flex flex-col gap-2 rounded-md p-2 -mx-2 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium text-foreground">
                      {productName}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span dir="ltr" className="font-mono">
                        {product.sku}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{copy.categories[product.category]}</span>
                    </span>
                  </div>
                  <Badge
                    variant="secondary"
                    color={isOutOfStock ? 'destructive' : 'warning'}
                  >
                    {isOutOfStock && (
                      <IconAlertTriangle
                        className="size-3"
                        aria-hidden="true"
                      />
                    )}
                    {isOutOfStock
                      ? copy.lowStock.outOfStock
                      : `${t.formatNumber(product.stock)} ${copy.lowStock.inStockUnit}`}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Progress
                    value={ratio}
                    aria-label={copy.lowStock.progressLabel(productName)}
                    className="flex-1"
                  />
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {copy.lowStock.thresholdPrefix}{' '}
                    {t.formatNumber(product.lowStockThreshold)}
                  </span>
                </div>
              </Link>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
