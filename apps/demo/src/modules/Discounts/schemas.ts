import { tableSearch } from '@bonyad/ravand/table'
import { toISODate } from '@bonyad/ui/lib/locale'
import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import {
  DISCOUNT_CATEGORIES,
  DISCOUNT_STATUS_LABELS,
  DISCOUNT_STATUSES,
  DISCOUNT_TYPE_LABELS,
  DISCOUNT_TYPES,
} from './constants'
import { getDiscountsMessages } from './messages'
import type { Discount } from './types'

const createDiscountsSearch = (locale: Locale) => {
  const t = getDiscountsMessages(locale).list
  return tableSearch({
    filters: {
      q: z
        .string()
        .optional()
        .meta({ label: t.search, placeholder: t.searchPlaceholder }),
      status: z.array(z.enum(DISCOUNT_STATUSES)).optional().meta({
        label: t.status,
        options: DISCOUNT_STATUS_LABELS[locale],
      }),
      type: z.enum(DISCOUNT_TYPES).optional().meta({
        label: t.type,
        options: DISCOUNT_TYPE_LABELS[locale],
      }),
    },
    sort: ['code', 'value', 'usedCount', 'endsAt'],
    defaultSort: '-endsAt',
    pageSize: 10,
  })
}

export const discountsSearch = createDiscountsSearch('fa')

export const discountsSearchByLocale: Record<Locale, typeof discountsSearch> = {
  fa: discountsSearch,
  en: createDiscountsSearch('en'),
}

export type DiscountsSearch = z.infer<typeof discountsSearch>

export function createDiscountFormSchema(locale: Locale) {
  const t = getDiscountsMessages(locale).validation
  return z
    .object({
      code: z
        .string()
        .trim()
        .min(1, t.codeRequired)
        .regex(/^[A-Za-z0-9-]{3,20}$/, t.codePattern),
      title: z.string().trim().min(1, t.titleRequired),
      type: z.enum(DISCOUNT_TYPES),
      percentValue: z.number().min(1, t.percentRange).max(90, t.percentRange),
      fixedValue: z.number().positive(t.fixedRequired).optional(),
      period: z
        .object({
          from: z.string().min(1),
          to: z.string().min(1).optional(),
        })
        .optional(),
      categories: z.array(z.enum(DISCOUNT_CATEGORIES)),
      productId: z.string().optional(),
      usageLimit: z.number().int().positive(t.usageLimitPositive).optional(),
      onePerCustomer: z.boolean(),
      enabled: z.boolean(),
      description: z.string().max(400),
    })
    .superRefine((values, ctx) => {
      if (
        values.type === 'fixed' &&
        (!values.fixedValue || values.fixedValue <= 0)
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['fixedValue'],
          message: t.fixedRequired,
        })
      }
      if (!values.period?.from || !values.period?.to) {
        ctx.addIssue({
          code: 'custom',
          path: ['period'],
          message: t.periodRequired,
        })
      }
    })
}

export type DiscountFormValues = z.input<
  ReturnType<typeof createDiscountFormSchema>
>

const todayIso = () => toISODate(new Date())
const plusDaysIso = (days: number) =>
  toISODate(new Date(Date.now() + days * 86_400_000))

export const emptyDiscountForm = (): DiscountFormValues => ({
  code: '',
  title: '',
  type: 'percent',
  percentValue: 15,
  fixedValue: 250_000,
  period: { from: todayIso(), to: plusDaysIso(14) },
  categories: [],
  productId: undefined,
  usageLimit: 100,
  onePerCustomer: true,
  enabled: true,
  description: '',
})

export function toDiscountFormValues(
  discount: Discount,
  locale: Locale,
): DiscountFormValues {
  return {
    code: discount.code,
    title: locale === 'en' ? discount.titleEn : discount.titleFa,
    type: discount.type,
    percentValue: discount.type === 'percent' ? discount.value : 15,
    fixedValue: discount.type === 'fixed' ? discount.value : 250_000,
    period: { from: discount.startsAt, to: discount.endsAt },
    categories: discount.categories,
    productId: discount.productId,
    usageLimit: discount.usageLimit ?? undefined,
    onePerCustomer: discount.onePerCustomer,
    enabled: discount.enabled,
    description:
      locale === 'en' ? discount.descriptionEn : discount.descriptionFa,
  }
}
