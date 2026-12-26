import { dateRange, tableSearch } from '@bonyad/ravand/table'
import { toISODate } from '@bonyad/ui/lib/locale'
import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import {
  CUSTOMER_CITIES,
  CUSTOMER_TIER_LABELS_BY_LOCALE,
  CUSTOMER_TIERS,
} from './constants'
import { customerCity, customerMessages } from './messages'
import type { Customer } from './types'

// --- Customers list: the URL contract (validateSearch of /customers) ---

const YES_NO = {
  fa: { true: 'فعال', false: 'غیرفعال' },
  en: { true: 'Active', false: 'Inactive' },
} as const

/** The list's search schema; the filter bar's labels follow the locale. */
function createCustomersSearch(locale: Locale) {
  const t = customerMessages[locale]
  return tableSearch({
    filters: {
      q: z
        .string()
        .optional()
        .meta({ label: t.search, placeholder: t.searchPlaceholder }),
      tier: z.array(z.enum(CUSTOMER_TIERS)).optional().meta({
        label: t.tier,
        options: CUSTOMER_TIER_LABELS_BY_LOCALE[locale],
      }),
      active: z
        .boolean()
        .optional()
        .meta({ label: t.active, options: YES_NO[locale] }),
      joinedAt: dateRange().optional().meta({ label: t.joinedAt }),
    },
    sort: ['totalSpent', 'ordersCount', 'joinedAt'],
    defaultSort: '-totalSpent',
    pageSize: 10,
  })
}

export const customersSearchByLocale = {
  fa: createCustomersSearch('fa'),
  en: createCustomersSearch('en'),
}

/** The route's `validateSearch`: both locales share the same URL shape. */
export const customersSearch = customersSearchByLocale.fa

export type CustomersSearch = z.infer<typeof customersSearch>

// --- Customer form ---

export function createCustomerFormSchema(locale: Locale) {
  const t = customerMessages[locale]
  return z.object({
    name: z.string().trim().min(2, t.nameRequired),
    nameEn: z.string().trim().min(2, t.nameEnRequired),
    email: z.email(t.emailInvalid),
    phone: z.string().regex(/^\+?[\d\s-]{7,20}$/, t.phoneInvalid),
    /** Any city: the suggestions are only the common ones. */
    city: z.string().trim().min(1, t.cityRequired),
    birthDate: z
      .string()
      .refine((date) => date <= toISODate(new Date()), t.birthDateFuture),
    tier: z.enum(CUSTOMER_TIERS),
    active: z.boolean(),
    notes: z.string(),
  })
}

export type CustomerFormSchema = ReturnType<typeof createCustomerFormSchema>

export type CustomerFormValues = z.input<CustomerFormSchema>

export const emptyCustomerForm: CustomerFormValues = {
  name: '',
  nameEn: '',
  email: '',
  phone: '',
  city: '',
  birthDate: '',
  tier: 'new',
  active: true,
  notes: '',
}

/** Server customer → form values; `notes` is the active locale's note. */
export const toCustomerFormValues = (
  customer: Customer,
  locale: Locale,
): CustomerFormValues => ({
  name: customer.name,
  nameEn: customer.nameEn,
  email: customer.email,
  phone: customer.phone,
  city: customerCity(customer, locale),
  birthDate: customer.birthDate,
  tier: customer.tier,
  active: customer.active,
  notes: locale === 'en' ? customer.notesEn : customer.notes,
})

/** Validated form values → the API's input. The note is saved in the locale it was written in. */
export function toCustomerInput(
  values: z.output<CustomerFormSchema>,
  locale: Locale,
  existing?: Customer,
) {
  const city = CUSTOMER_CITIES.find(
    ({ fa, en }) => fa === values.city || en === values.city,
  )
  return {
    name: values.name,
    nameEn: values.nameEn,
    email: values.email,
    phone: values.phone,
    city: city?.fa ?? values.city,
    cityEn: city?.en ?? values.city,
    birthDate: values.birthDate,
    tier: values.tier,
    active: values.active,
    notes: locale === 'fa' ? values.notes : (existing?.notes ?? values.notes),
    notesEn:
      locale === 'en' ? values.notes : (existing?.notesEn ?? values.notes),
  }
}
