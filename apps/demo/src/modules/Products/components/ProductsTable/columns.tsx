import { createAppColumnHelper } from '@bonyad/ravand/table'
import { Badge } from '@bonyad/ui/badge'
import { Progress } from '@bonyad/ui/progress'

import type { Locale } from '@/modules/Panel/i18n'

import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_STATUS_LABELS,
  PRODUCT_STATUS_VARIANTS,
} from '../../constants'
import { productMessages } from '../../messages'
import type { Product } from '../../types'
import { ProductRowActions } from '../ProductRowActions/ProductRowActions'

const col = createAppColumnHelper<Product>()

export function getProductColumns(locale: Locale) {
  const t = productMessages[locale]
  return col.columns([
    col.accessor('sku', {
      header: t.sku,
      cell: ({ cell }) => <cell.LtrCell />,
      enableSorting: false,
    }),
    col.accessor(
      (product) => (locale === 'en' ? product.nameEn : product.name),
      {
        id: 'name',
        header: t.name,
        enableSorting: false,
        meta: { card: 'title' },
        cell: ({ row, cell }) => (
          <div className="flex flex-wrap items-center gap-2">
            <cell.TextCell />
            <Badge variant="outline">
              {PRODUCT_CATEGORY_LABELS[locale][row.original.category]}
            </Badge>
          </div>
        ),
      },
    ),
    col.accessor('price', {
      header: ({ header }) => <header.DataTableColumnHeader title={t.price} />,
      cell: ({ cell }) => <cell.MoneyCell />,
      meta: { label: t.price },
    }),
    col.accessor('stock', {
      header: ({ header }) => <header.DataTableColumnHeader title={t.stock} />,
      cell: ({ row, cell }) => (
        <div className="flex min-w-20 items-center gap-2">
          <cell.NumberCell />
          <Progress
            className="flex-1"
            value={row.original.stock}
            max={Math.max(50, row.original.stock)}
            aria-label={t.stock}
          />
        </div>
      ),
      meta: { label: t.stock },
    }),
    col.accessor('rating', {
      header: ({ header }) => <header.DataTableColumnHeader title={t.rating} />,
      cell: ({ cell }) => <cell.NumberCell />,
      meta: { label: t.rating },
    }),
    col.accessor('featured', {
      header: t.featured,
      cell: ({ cell }) => <cell.BooleanCell />,
      enableSorting: false,
    }),
    col.accessor('status', {
      header: t.status,
      enableSorting: false,
      meta: { card: 'badge' },
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={PRODUCT_STATUS_LABELS[locale]}
          variants={PRODUCT_STATUS_VARIANTS}
        />
      ),
    }),
    col.accessor('updatedAt', {
      header: ({ header }) => (
        <header.DataTableColumnHeader title={t.updatedAt} />
      ),
      cell: ({ cell }) => <cell.DateCell />,
      meta: { label: t.updatedAt },
    }),
    col.display({
      id: 'actions',
      header: () => <span className="sr-only">{t.actions}</span>,
      enableHiding: false,
      cell: ({ row }) => <ProductRowActions product={row.original} />,
    }),
  ])
}
