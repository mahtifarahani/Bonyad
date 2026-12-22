import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Progress } from '@bonyad/ui/progress'

import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_STATUS_LABELS,
  PRODUCT_STATUS_COLORS,
} from '../../constants'
import { productMessages } from '../../messages'
import type { Product } from '../../types'
import { ProductRowActions } from '../ProductRowActions/ProductRowActions'

export function ProductGrid({ products }: { products: Product[] }) {
  const { locale } = useDemoLocale()
  const { formatMoney, formatNumber, emptyList } = useRavandStrings()
  const t = productMessages[locale]

  if (!products.length)
    return (
      <p className="rounded-lg border p-6 text-center text-muted-foreground">
        {emptyList}
      </p>
    )

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <Card key={product.id}>
          <CardHeader>
            <p className="text-sm text-muted-foreground">
              <bdi>{product.sku}</bdi>
            </p>
            <CardTitle>
              {locale === 'en' ? product.nameEn : product.name}
            </CardTitle>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline">
                {PRODUCT_CATEGORY_LABELS[locale][product.category]}
              </Badge>
              <Badge
                variant="secondary"
                color={PRODUCT_STATUS_COLORS[product.status]}
              >
                {PRODUCT_STATUS_LABELS[locale][product.status]}
              </Badge>
              {product.featured && (
                <Badge variant="secondary">{t.featured}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="mt-auto flex flex-col gap-2">
            <div className="flex justify-between gap-2 text-sm">
              <span>{t.stock}</span>
              <span className="tabular-nums">
                {formatNumber(product.stock)}
              </span>
            </div>
            <Progress
              value={product.stock}
              max={Math.max(50, product.stock)}
              aria-label={t.stock}
            />
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <span className="font-medium tabular-nums">
              {formatMoney(product.price)}
            </span>
            <ProductRowActions product={product} />
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
