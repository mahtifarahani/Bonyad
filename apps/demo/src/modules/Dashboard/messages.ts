import type { DashboardRange, OrderStatus, ProductCategory } from './types'

export const dashboardMessages = {
  fa: {
    description: 'کارهای در انتظار رسیدگی، روند فروش و وضعیت موجودی فروشگاه.',
    quickOrder: 'ثبت سریع سفارش',
    rangeLabel: 'بازهٔ زمانی داشبورد',
    ranges: {
      '30d': '۳۰ روزه',
      '6m': '۶ ماهه',
      '12m': '۱۲ ماهه',
    } satisfies Record<DashboardRange, string>,
    waiting: {
      heading: 'در انتظار اقدام',
      allClear: 'همه‌چیز به‌روز است',
      pendingTitle: 'سفارش در انتظار تأیید',
      toShipTitle: 'آمادهٔ ارسال',
      outOfStockTitle: 'کالای ناموجود',
      lowStockTitle: 'نزدیک به اتمام موجودی',
      needsRestock: 'نیاز به شارژ انبار',
      belowThreshold: 'کمتر از آستانهٔ هشدار',
      noneWaiting: 'موردی در صف نیست',
    },
    kpis: {
      summaryTitle: 'شاخص‌های دوره',
      totalRevenue: 'درآمد دوره',
      totalOrders: 'تعداد سفارش‌ها',
      avgOrderValue: 'میانگین هر سفارش',
      buyingCustomers: 'مشتریان خریدار',
      fulfillmentRate: 'نرخ تکمیل',
      vsPrevious: 'نسبت به دورهٔ قبل',
      noComparison: 'بدون دورهٔ مشابه قبلی',
      percentagePoints: 'واحد درصد',
    },
    revenueChart: {
      title: 'درآمد و سفارش‌ها',
      description: 'مجموع سفارش‌های غیرلغوشده به تفکیک تقویم جلالی.',
      ariaLabel: 'نمودار روند درآمد و تعداد سفارش در بازهٔ انتخابی',
      seriesRevenue: 'درآمد',
      seriesOrders: 'سفارش‌ها',
      axisRevenue: 'درآمد (محور چپ)',
      axisOrders: 'سفارش‌ها (محور راست)',
      partialNote: 'دورهٔ جاری (ناتمام)',
      millionSuffix: ' م',
      empty: 'در این بازه سفارشی ثبت نشده است.',
    },
    statusChart: {
      title: 'وضعیت سفارش‌های دوره',
      description: 'توزیع سفارش‌ها در بازهٔ انتخابی.',
      ariaLabel: 'نمودار حلقه‌ای توزیع وضعیت سفارش‌ها',
      totalLabel: 'سفارش',
      countLabel: 'تعداد',
      revenueLabel: 'ارزش',
    },
    statuses: {
      pending: 'در انتظار',
      paid: 'پرداخت‌شده',
      shipped: 'ارسال‌شده',
      cancelled: 'لغوشده',
    } satisfies Record<OrderStatus, string>,
    categories: {
      books: 'کتاب',
      audio: 'صوتی',
      accessories: 'اکسسوری',
      stationery: 'نوشت‌افزار',
    } satisfies Record<ProductCategory, string>,
    recentOrders: {
      title: 'سفارش‌های اخیر',
      description: 'آخرین سفارش‌های ثبت‌شده در فروشگاه.',
      viewAll: 'مشاهدهٔ همه',
      empty: 'سفارشی یافت نشد.',
    },
    lowStock: {
      title: 'موجودی کم و ناموجود',
      description: 'محصولاتی که به آستانهٔ هشدار موجودی رسیده‌اند.',
      viewAll: 'مدیریت محصولات',
      outOfStock: 'ناموجود',
      inStockUnit: 'عدد',
      thresholdPrefix: 'حداقل مجاز:',
      progressLabel: (name: string) => `وضعیت موجودی ${name}`,
      empty: 'همهٔ محصولات موجودی کافی دارند.',
    },
    tour: {
      start: 'راهنمای داشبورد',
      welcome: {
        title: 'به داشبورد خوش آمدید',
        description: 'در چند قدم کوتاه بخش‌های اصلی این صفحه را ببینید.',
      },
      waiting: {
        title: 'اول این کارها',
        description:
          'سفارش‌ها و کالاهایی که منتظر شما هستند. هر کدام فهرست خودش را باز می‌کند.',
      },
      range: {
        title: 'بازهٔ زمانی',
        description: 'نمودارها و شاخص‌های صفحه با این بازه عوض می‌شوند.',
      },
      quickOrder: {
        title: 'ثبت سریع سفارش',
        description: 'سفارش تلفنی را بدون ترک داشبورد ثبت کنید.',
      },
      lowStock: {
        title: 'موجودی رو به اتمام',
        description: 'کالاهایی که باید زودتر شارژ شوند اینجا هستند.',
      },
    },
    error: {
      title: 'بارگذاری داشبورد ناموفق بود.',
      retry: 'تلاش دوباره',
    },
  },
  en: {
    description: 'What needs attention now, sales trend, and stock alerts.',
    quickOrder: 'Quick order',
    rangeLabel: 'Dashboard date range',
    ranges: {
      '30d': '30 days',
      '6m': '6 months',
      '12m': '12 months',
    } satisfies Record<DashboardRange, string>,
    waiting: {
      heading: 'Needs attention',
      allClear: 'All caught up',
      pendingTitle: 'Orders to confirm',
      toShipTitle: 'Ready to ship',
      outOfStockTitle: 'Out of stock',
      lowStockTitle: 'Low stock',
      needsRestock: 'Needs restocking',
      belowThreshold: 'At or below threshold',
      noneWaiting: 'Nothing waiting',
    },
    kpis: {
      summaryTitle: 'Period metrics',
      totalRevenue: 'Period revenue',
      totalOrders: 'Orders',
      avgOrderValue: 'Avg. order value',
      buyingCustomers: 'Active buyers',
      fulfillmentRate: 'Fulfilment rate',
      vsPrevious: 'vs previous period',
      noComparison: 'No prior period to compare',
      percentagePoints: 'pts',
    },
    revenueChart: {
      title: 'Revenue and orders',
      description: 'Non-cancelled orders across the selected period.',
      ariaLabel: 'Revenue and order count over the selected period',
      seriesRevenue: 'Revenue',
      seriesOrders: 'Orders',
      axisRevenue: 'Revenue (left axis)',
      axisOrders: 'Orders (right axis)',
      partialNote: 'Current period (in progress)',
      millionSuffix: 'M',
      empty: 'No orders recorded in this period.',
    },
    statusChart: {
      title: 'Orders by status',
      description: 'Distribution across the selected period.',
      ariaLabel: 'Donut chart of order status distribution',
      totalLabel: 'orders',
      countLabel: 'Count',
      revenueLabel: 'Value',
    },
    statuses: {
      pending: 'Pending',
      paid: 'Paid',
      shipped: 'Shipped',
      cancelled: 'Cancelled',
    } satisfies Record<OrderStatus, string>,
    categories: {
      books: 'Books',
      audio: 'Audio',
      accessories: 'Accessories',
      stationery: 'Stationery',
    } satisfies Record<ProductCategory, string>,
    recentOrders: {
      title: 'Recent orders',
      description: 'Latest orders placed in the store.',
      viewAll: 'View all',
      empty: 'No orders found.',
    },
    lowStock: {
      title: 'Low & out of stock',
      description: 'Products at or below their reorder threshold.',
      viewAll: 'Manage products',
      outOfStock: 'Out of stock',
      inStockUnit: 'left',
      thresholdPrefix: 'Threshold:',
      progressLabel: (name: string) => `Stock level for ${name}`,
      empty: 'All products are sufficiently stocked.',
    },
    tour: {
      start: 'Dashboard tour',
      welcome: {
        title: 'Welcome to the dashboard',
        description: 'See the main parts of this page in a few short steps.',
      },
      waiting: {
        title: 'Start with these',
        description:
          'Orders and products waiting for you. Each opens its own list.',
      },
      range: {
        title: 'Date range',
        description: 'The charts and metrics on the page follow this range.',
      },
      quickOrder: {
        title: 'Quick order',
        description: 'Record a phone order without leaving the dashboard.',
      },
      lowStock: {
        title: 'Running out',
        description: 'Products to restock soon are here.',
      },
    },
    error: {
      title: 'Failed to load dashboard data.',
      retry: 'Try again',
    },
  },
} as const

export function useDashboardCopy(locale: string) {
  return locale === 'en' ? dashboardMessages.en : dashboardMessages.fa
}
