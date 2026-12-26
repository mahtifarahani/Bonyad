import { tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import {
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_STATUSES,
  PRODUCT_STATUS_LABELS,
} from './constants'
import { productMessages } from './messages'
import type { ProductTag } from './types'

export const PRODUCT_VIEWS = ['table', 'grid'] as const
export type ProductView = (typeof PRODUCT_VIEWS)[number]

function createProductsSearch(locale: Locale) {
  const t = productMessages[locale]
  return tableSearch({
    filters: {
      q: z
        .string()
        .optional()
        .meta({ label: t.search, placeholder: t.searchPlaceholder }),
      category: z
        .array(z.enum(PRODUCT_CATEGORIES))
        .optional()
        .meta({ label: t.category, options: PRODUCT_CATEGORY_LABELS[locale] }),
      status: z
        .array(z.enum(PRODUCT_STATUSES))
        .optional()
        .meta({ label: t.status, options: PRODUCT_STATUS_LABELS[locale] }),
      featured: z.boolean().optional().meta({ label: t.featured }),
      view: z.enum(PRODUCT_VIEWS).optional().meta({ hidden: true }),
      product: z.string().optional().meta({ hidden: true }),
    },
    sort: ['price', 'stock', 'rating', 'updatedAt'],
    defaultSort: '-updatedAt',
    pageSize: 12,
    pageSizes: [12, 24, 48],
  })
}

export const productsSearch = createProductsSearch('fa')
export const productsSearchByLocale = {
  fa: productsSearch,
  en: createProductsSearch('en'),
}
export type ProductsSearch = z.infer<typeof productsSearch>

export const MAX_PRODUCT_TAGS = 5

/** Typed tags → stored ones: a tag in use brings its translation, a new one is the same in both. */
export const toProductTags = (
  texts: string[],
  known: ProductTag[],
): ProductTag[] =>
  texts.map(
    (text) =>
      known.find((tag) => tag.fa === text || tag.en === text) ?? {
        fa: text,
        en: text,
      },
  )

export function createProductFormSchema(locale: Locale) {
  const t = productMessages[locale]
  return z.object({
    sku: z.string().trim().min(1, t.required),
    name: z.string().trim().min(1, t.required),
    nameEn: z.string().trim().min(1, t.required),
    category: z.enum(PRODUCT_CATEGORIES),
    price: z.number({ error: t.required }).nonnegative(),
    stock: z.number({ error: t.required }).int().nonnegative(),
    status: z.enum(PRODUCT_STATUSES),
    featured: z.boolean(),
    rating: z.number().min(1).max(5),
    description: z.string().trim(),
    descriptionEn: z.string().trim(),
    /** In the panel's language; `toProductTags` finds the other one. */
    tags: z.array(z.string()).max(MAX_PRODUCT_TAGS),
    files: z
      .array(
        z.file().refine((file) => file.type.startsWith('image/'), t.imageOnly),
      )
      .max(1)
      .optional(),
  })
}
