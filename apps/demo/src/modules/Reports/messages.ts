import type { CustomerTier, ProductCategory } from './types'

export const reportsMessages = {
  fa: {
    description:
      'تحلیل مدیریتی عملکرد دسته‌بندی‌ها، ارزش مشتریان و حاشیه سود (ویژه ادمین کل).',
    exportCsv: 'خروجی CSV',
    summary: {
      avgOrderValue: 'میانگین ارزش سفارش',
      repeatCustomerRate: 'نرخ خرید مجدد',
      grossMarginPct: 'حاشیه سود ناخالص',
      cancelledRate: 'نرخ لغو سفارش',
    },
    categoryChart: {
      title: 'عملکرد دسته‌بندی محصولات',
      description: 'مقایسه درآمد (میلیون تومان) و تعداد واحد فروخته‌شده.',
      ariaLabel: 'نمودار میله‌ای مقایسه‌ای درآمد و واحد فروش هر دسته‌بندی',
      revenueSeries: 'درآمد (میلیون)',
      unitsSeries: 'تعداد فروش',
      marginLabel: 'حاشیه سود',
    },
    tierCard: {
      title: 'تفکیک مشتریان بر اساس سطح',
      description: 'تعداد مشتریان و مجموع خرید ثبت‌شده در هر سطح.',
      customersUnit: 'مشتری',
      progressLabel: (tier: string) => `سهم خرید سطح ${tier}`,
    },
    categories: {
      books: 'کتاب',
      audio: 'صوتی',
      accessories: 'اکسسوری',
      stationery: 'لوازم‌التحریر',
    } satisfies Record<ProductCategory, string>,
    tiers: {
      vip: 'ویژه (VIP)',
      regular: 'عادی',
      new: 'جدید',
    } satisfies Record<CustomerTier, string>,
    csv: {
      filename: 'ravand-executive-report.csv',
      section: 'بخش',
      metric: 'شاخص',
      value: 'مقدار',
      secondary: 'تکمیلی',
    },
    error: {
      title: 'بارگذاری گزارش‌ها ناموفق بود.',
      retry: 'تلاش مجدد',
    },
  },
  en: {
    description:
      'Executive analytics across product categories, customer value, and margins (Super Admin only).',
    exportCsv: 'Export CSV',
    summary: {
      avgOrderValue: 'Avg. Order Value',
      repeatCustomerRate: 'Repeat Customer Rate',
      grossMarginPct: 'Gross Margin',
      cancelledRate: 'Cancellation Rate',
    },
    categoryChart: {
      title: 'Category Performance',
      description: 'Grouped comparison of revenue (millions) and units sold.',
      ariaLabel: 'Grouped bar chart comparing category revenue and units sold',
      revenueSeries: 'Revenue (M)',
      unitsSeries: 'Units Sold',
      marginLabel: 'Margin',
    },
    tierCard: {
      title: 'Customer Tier Breakdown',
      description: 'Customer count and lifetime spend share per tier.',
      customersUnit: 'customers',
      progressLabel: (tier: string) => `Spend share for ${tier} tier`,
    },
    categories: {
      books: 'Books',
      audio: 'Audio',
      accessories: 'Accessories',
      stationery: 'Stationery',
    } satisfies Record<ProductCategory, string>,
    tiers: {
      vip: 'VIP',
      regular: 'Regular',
      new: 'New',
    } satisfies Record<CustomerTier, string>,
    csv: {
      filename: 'ravand-executive-report.csv',
      section: 'Section',
      metric: 'Metric',
      value: 'Value',
      secondary: 'Detail',
    },
    error: {
      title: 'Failed to load executive reports.',
      retry: 'Retry',
    },
  },
} as const

export function useReportsCopy(locale: string) {
  return locale === 'en' ? reportsMessages.en : reportsMessages.fa
}
