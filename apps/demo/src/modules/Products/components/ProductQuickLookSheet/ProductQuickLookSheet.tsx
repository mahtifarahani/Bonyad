import { useId, useState } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { ModalHotkeysScope, showModal } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Label } from '@bonyad/ui/label'
import { NumberStepper } from '@bonyad/ui/number-stepper'
import { Rating } from '@bonyad/ui/rating'
import { Separator } from '@bonyad/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@bonyad/ui/sheet'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Spinner } from '@bonyad/ui/spinner'
import { IconPencil } from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { productDetailQuery, updateProductStock } from '../../api'
import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_STATUS_COLORS,
  PRODUCT_STATUS_LABELS,
} from '../../constants'
import { productMessages } from '../../messages'
import { ProductDialog } from '../ProductDialog/ProductDialog'
import { StockMeter } from '../StockMeter'

interface ProductQuickLookSheetProps {
  productId?: string
  onClose: () => void
}

/** Quick-look sheet driven by `?product=<id>`: inventory adjustment, sales summary, recent sales, and edit. */
export function ProductQuickLookSheet({
  productId,
  onClose,
}: ProductQuickLookSheetProps) {
  useDemoRole()
  const can = useCan()
  const canWrite = can('products.write')
  const { locale } = useDemoLocale()
  const t = productMessages[locale]
  const strings = useRavandStrings()
  const stockId = useId()

  const detail = useQuery({
    ...productDetailQuery(productId ?? ''),
    enabled: Boolean(productId),
  })
  const product = detail.data

  const [draft, setDraft] = useState<{
    productId: string
    baseStock: number
    value: number | null
  } | null>(null)
  const draftStock: number | null =
    product &&
    draft &&
    draft.productId === product.id &&
    draft.baseStock === product.stock
      ? draft.value
      : (product?.stock ?? null)

  const saveStock = useMutation(updateProductStock(productId ?? ''))

  const name = product
    ? locale === 'en'
      ? product.nameEn
      : product.name
    : t.quickLook
  const description = product
    ? locale === 'en'
      ? product.descriptionEn
      : product.description
    : ''
  const stockChanged =
    product !== undefined && draftStock !== null && draftStock !== product.stock

  return (
    <Sheet
      open={Boolean(productId)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="sm:max-w-md">
        <ModalHotkeysScope>
          <SheetHeader className="border-b">
            {product && (
              <span
                dir="ltr"
                className="w-fit font-mono text-xs text-muted-foreground"
              >
                {product.sku}
              </span>
            )}
            <SheetTitle>{name}</SheetTitle>
            {product && (
              <SheetDescription className="flex flex-wrap items-center gap-1.5 pt-1">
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
              </SheetDescription>
            )}
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4">
            {detail.isPending ? (
              <div className="flex flex-col gap-4" aria-busy="true">
                <Skeleton className="h-12 w-full rounded-md" />
                <Skeleton className="h-24 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-32 w-full rounded-lg" />
              </div>
            ) : detail.isError ? (
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                <p className="text-sm font-medium text-destructive">
                  {t.detailLoadError}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void detail.refetch()}
                >
                  {t.retry}
                </Button>
              </div>
            ) : (
              product && (
                <>
                  {product.photo && (
                    <img
                      src={product.photo}
                      alt={t.photoOf(name)}
                      className="mx-auto aspect-square w-full max-w-64 rounded-lg border object-cover"
                    />
                  )}

                  {description && (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  )}

                  {product.tags.length > 0 && (
                    <ul aria-label={t.tags} className="flex flex-wrap gap-1.5">
                      {product.tags.map((tag) => (
                        <li key={tag.fa}>
                          <Badge variant="secondary">{tag[locale]}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}

                  <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-3">
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.price}
                      </dt>
                      <dd className="text-base font-semibold tabular-nums">
                        {strings.formatMoney(product.price)}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.rating}
                      </dt>
                      <dd className="inline-flex items-center gap-1 text-base font-semibold tabular-nums">
                        {strings.formatNumber(product.rating, {
                          maximumFractionDigits: 1,
                        })}
                        <Rating value={product.rating} readOnly size="sm" />
                      </dd>
                    </div>
                  </dl>

                  <section className="flex flex-col gap-3 rounded-lg border p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">
                        {t.stockSection}
                      </h3>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {t.thresholdLabel}:{' '}
                        {strings.formatNumber(product.lowStockThreshold)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <StockMeter className="flex-1" product={product} />
                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        {t.unitsCount(
                          strings.formatNumber(product.stock),
                          product.stock,
                        )}
                      </span>
                    </div>

                    {canWrite && (
                      <div className="flex flex-col gap-2 pt-1">
                        <Label
                          htmlFor={stockId}
                          className="text-xs text-muted-foreground"
                        >
                          {t.stockInputLabel}
                        </Label>
                        <div className="flex items-center gap-2">
                          <NumberStepper
                            id={stockId}
                            min={0}
                            max={9999}
                            value={draftStock}
                            onValueChange={(value) =>
                              setDraft({
                                productId: product.id,
                                baseStock: product.stock,
                                value,
                              })
                            }
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            size="sm"
                            disabled={!stockChanged || saveStock.isPending}
                            aria-busy={saveStock.isPending || undefined}
                            onClick={() => {
                              if (draftStock !== null) {
                                saveStock.mutate(draftStock)
                              }
                            }}
                          >
                            {saveStock.isPending && (
                              <Spinner aria-hidden data-icon="inline-start" />
                            )}
                            {t.saveStock}
                          </Button>
                        </div>
                      </div>
                    )}
                  </section>

                  <Separator />

                  <section className="flex flex-col gap-3">
                    <h3 className="text-sm font-semibold">{t.salesSummary}</h3>
                    <dl className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-0.5 rounded-lg border p-3">
                        <dt className="text-xs text-muted-foreground">
                          {t.unitsSold}
                        </dt>
                        <dd className="text-base font-semibold tabular-nums">
                          {strings.formatNumber(product.totalUnitsSold)}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5 rounded-lg border p-3">
                        <dt className="text-xs text-muted-foreground">
                          {t.totalRevenue}
                        </dt>
                        <dd className="text-base font-semibold tabular-nums">
                          {strings.formatMoney(product.totalRevenue)}
                        </dd>
                      </div>
                    </dl>
                  </section>

                  <section className="flex flex-col gap-2.5">
                    <h3 className="text-sm font-semibold">{t.recentSales}</h3>
                    {product.recentSales.length === 0 ? (
                      <p className="rounded-lg border py-6 text-center text-xs text-muted-foreground">
                        {t.noSales}
                      </p>
                    ) : (
                      <div className="divide-y rounded-lg border">
                        {product.recentSales.map((sale) => (
                          <Link
                            key={sale.orderId}
                            to="/orders/$id"
                            params={{ id: sale.orderId }}
                            className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                          >
                            <div className="flex min-w-0 flex-col gap-0.5">
                              <span
                                dir="ltr"
                                className="w-fit font-mono text-xs font-semibold"
                              >
                                {sale.orderCode}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {locale === 'en'
                                  ? sale.customerEn
                                  : sale.customer}
                              </span>
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-0.5 text-end">
                              <span className="text-xs font-semibold tabular-nums">
                                {strings.formatMoney(sale.total)}
                              </span>
                              <span className="text-xs text-muted-foreground tabular-nums">
                                {t.unitsCount(
                                  strings.formatNumber(sale.qty),
                                  sale.qty,
                                )}{' '}
                                · {strings.formatDate(sale.createdAt)}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )
            )}
          </div>

          <SheetFooter className="border-t sm:flex-row sm:justify-between">
            {canWrite && product && (
              <Button
                type="button"
                onClick={() => void showModal(ProductDialog, { product })}
              >
                <IconPencil data-icon="inline-start" aria-hidden />
                {t.edit}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              {t.close}
            </Button>
          </SheetFooter>
        </ModalHotkeysScope>
      </SheetContent>
    </Sheet>
  )
}
