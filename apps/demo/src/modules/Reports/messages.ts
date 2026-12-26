import type { ReportMetric, ReportPreset, ReportRankBy } from './schemas'
import type { ProductCategory } from './types'

export const reportsMessages = {
  fa: {
    description:
      'تحلیل فروش، دسته‌بندی‌ها، پرفروش‌ترین کالاها و شهرها بر اساس سفارش‌های ثبت‌شده.',
    exportCsv: 'خروجی CSV',
    presetLabel: 'بازهٔ زمانی گزارش',
    dateRangeLabel: 'بازهٔ تاریخ دلخواه',
    dateRangePlaceholder: 'بازهٔ دلخواه',
    presets: {
      '30d': '۳۰ روزه',
      '90d': '۹۰ روزه',
      '6m': '۶ ماهه',
      '12m': '۱۲ ماهه',
    } satisfies Record<ReportPreset, string>,
    metricsGroupLabel: 'انتخاب شاخص نمودار',
    metrics: {
      revenue: 'درآمد فروش',
      orders: 'تعداد سفارش‌ها',
      avgOrder: 'میانگین ارزش سفارش',
      cancelled: 'نرخ لغو سفارش',
    } satisfies Record<ReportMetric, string>,
    metricDescriptions: {
      revenue: 'مجموع درآمد سفارش‌های غیرلغوشده در طول بازهٔ انتخابی.',
      orders: 'تعداد کل سفارش‌های ثبت‌شده در هر بخش از بازهٔ انتخابی.',
      avgOrder: 'میانگین مبلغ هر سفارش غیرلغوشده در طول بازهٔ انتخابی.',
      cancelled: 'درصد سفارش‌های لغوشده از کل سفارش‌های هر بازه.',
    } satisfies Record<ReportMetric, string>,
    chartAria: (metric: string) => `نمودار روند ${metric}`,
    partialNote: 'دورهٔ جاری (ناتمام)',
    cancelledCountLabel: 'تعداد لغوشده',
    vsPrevious: 'نسبت به دورهٔ قبل',
    noComparison: 'بدون مقایسه',
    percentagePoints: 'واحد درصد',
    millionSuffix: ' م',
    emptySeries: 'در این بازه سفارشی ثبت نشده است.',
    breakdown: {
      title: 'تفکیک فروش بر اساس دسته‌بندی',
      description: 'بر اساس اقلام سفارش‌های غیرلغوشده در بازهٔ انتخابی.',
      category: 'دسته‌بندی',
      units: 'تعداد فروش',
      orders: 'سفارش‌ها',
      avgPrice: 'میانگین قیمت قلم',
      revenue: 'درآمد',
      share: 'سهم',
      totalRow: 'جمع کل',
      empty: 'داده‌ای برای این بازه وجود ندارد.',
    },
    ranking: {
      title: 'برترین‌ها',
      description: 'رتبه‌بندی بر اساس درآمد در بازهٔ انتخابی.',
      modeLabel: 'رتبه‌بندی بر اساس',
      modes: {
        products: 'محصولات',
        cities: 'شهرها',
      } satisfies Record<ReportRankBy, string>,
      unitsSuffix: 'عدد',
      ordersSuffix: 'سفارش',
      empty: 'موردی در این بازه ثبت نشده است.',
    },
    categories: {
      books: 'کتاب',
      audio: 'صوتی',
      accessories: 'لوازم جانبی',
      stationery: 'نوشت‌افزار',
    } satisfies Record<ProductCategory, string>,
    csv: {
      filename: 'bonyad-sales-report.csv',
      section: 'بخش',
      name: 'عنوان',
      primary: 'مقدار اصلی',
      secondary: 'جزئیات',
    },
    error: {
      title: 'بارگذاری گزارش‌ها ناموفق بود.',
      retry: 'تلاش دوباره',
    },
  },
  en: {
    description:
      'Sales analytics by period, category breakdown, and top products or cities computed from real orders.',
    exportCsv: 'Export CSV',
    presetLabel: 'Report period preset',
    dateRangeLabel: 'Custom date range',
    dateRangePlaceholder: 'Custom range',
    presets: {
      '30d': '30 days',
      '90d': '90 days',
      '6m': '6 months',
      '12m': '12 months',
    } satisfies Record<ReportPreset, string>,
    metricsGroupLabel: 'Select chart metric',
    metrics: {
      revenue: 'Sales revenue',
      orders: 'Orders',
      avgOrder: 'Avg. order value',
      cancelled: 'Cancellation rate',
    } satisfies Record<ReportMetric, string>,
    metricDescriptions: {
      revenue:
        'Total revenue from non-cancelled orders across the selected period.',
      orders: 'Total orders placed across each bucket in the period.',
      avgOrder: 'Average value of non-cancelled orders over time.',
      cancelled: 'Share of cancelled orders out of all orders in each period.',
    } satisfies Record<ReportMetric, string>,
    chartAria: (metric: string) => `${metric} trend chart`,
    partialNote: 'Current period (in progress)',
    cancelledCountLabel: 'Cancelled orders',
    vsPrevious: 'vs previous period',
    noComparison: 'No prior period',
    percentagePoints: 'pts',
    millionSuffix: 'M',
    emptySeries: 'No orders recorded in this period.',
    breakdown: {
      title: 'Breakdown by category',
      description:
        'Computed from non-cancelled order items in the selected period.',
      category: 'Category',
      units: 'Units sold',
      orders: 'Orders',
      avgPrice: 'Avg. item price',
      revenue: 'Revenue',
      share: 'Share',
      totalRow: 'Total',
      empty: 'No category sales in this period.',
    },
    ranking: {
      title: 'Top performers',
      description: 'Ranked by revenue in the selected period.',
      modeLabel: 'Rank by',
      modes: {
        products: 'Products',
        cities: 'Cities',
      } satisfies Record<ReportRankBy, string>,
      unitsSuffix: 'sold',
      ordersSuffix: 'orders',
      empty: 'No results in this period.',
    },
    categories: {
      books: 'Books',
      audio: 'Audio',
      accessories: 'Accessories',
      stationery: 'Stationery',
    } satisfies Record<ProductCategory, string>,
    csv: {
      filename: 'bonyad-sales-report.csv',
      section: 'Section',
      name: 'Name',
      primary: 'Primary value',
      secondary: 'Detail',
    },
    error: {
      title: 'Failed to load reports.',
      retry: 'Try again',
    },
  },
} as const

export function useReportsCopy(locale: string) {
  return locale === 'en' ? reportsMessages.en : reportsMessages.fa
}
