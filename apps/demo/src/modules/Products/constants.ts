export const PRODUCT_CATEGORIES = [
  'books',
  'audio',
  'accessories',
  'stationery',
] as const
export const PRODUCT_STATUSES = ['active', 'draft', 'out_of_stock'] as const
export const PRODUCT_STATUS_VARIANTS = {
  active: 'default',
  draft: 'secondary',
  out_of_stock: 'destructive',
} as const

export const PRODUCT_CATEGORY_LABELS = {
  fa: {
    books: 'کتاب',
    audio: 'صوتی',
    accessories: 'لوازم جانبی',
    stationery: 'نوشت‌افزار',
  },
  en: {
    books: 'Books',
    audio: 'Audio',
    accessories: 'Accessories',
    stationery: 'Stationery',
  },
}

export const PRODUCT_STATUS_LABELS = {
  fa: { active: 'فعال', draft: 'پیش‌نویس', out_of_stock: 'ناموجود' },
  en: { active: 'Active', draft: 'Draft', out_of_stock: 'Out of stock' },
}
