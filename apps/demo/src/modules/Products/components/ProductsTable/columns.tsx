import { actionsColumn, createAppColumnHelper } from '@bonyad/ravand/table'
import { Badge } from '@bonyad/ui/badge'
import { Progress } from '@bonyad/ui/progress'

import type { Locale } from '@/modules/Panel/i18n'

import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_STATUS_COLORS,
  PRODUCT_STATUS_LABELS,
} from '../../constants'
import { productMessages } from '../../messages'
import type { Product } from '../../types'
import { ProductRowActions } from '../ProductRowActions/ProductRowActions'

const col = createAppColumnHelper<Product>()

export function getProductColumns(
  locale: Locale,
  onQuickLook: (id: string) => void,
) {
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
        meta: { label: t.name, card: 'title' },
        cell: ({ row }) => {
          const name = locale === 'en' ? row.original.nameEn : row.original.name
          return (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onQuickLook(row.original.id)}
                className="text-start font-medium underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {name}
              </button>
              <Badge variant="outline">
                {PRODUCT_CATEGORY_LABELS[locale][row.original.category]}
              </Badge>
            </div>
          )
        },
      },
    ),
    col.accessor('price', {
      header: t.price,
      cell: ({ cell }) => <cell.MoneyCell />,
    }),
    col.accessor('stock', {
      header: t.stock,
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
    }),
    col.accessor('rating', {
      header: t.rating,
      cell: ({ cell }) => <cell.NumberCell />,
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
          colors={PRODUCT_STATUS_COLORS}
        />
      ),
    }),
    col.accessor('updatedAt', {
      header: t.updatedAt,
      cell: ({ cell }) => <cell.DateCell />,
    }),
    actionsColumn<Product>(
      (product) => (
        <ProductRowActions product={product} onQuickLook={onQuickLook} />
      ),
      { label: t.actions },
    ),
  ])
}
