import type { DashboardRange, OrderStatus, ProductCategory } from './types'

export const dashboardMessages = {
  fa: {
    description: 'نمای کلی عملکرد فروش، وضعیت سفارش‌ها و هشدارهای موجودی.',
    quickOrder: 'ثبت سریع سفارش',
    rangeLabel: 'بازه زمانی گزارش',
    ranges: {
      '30d': '۳۰ روزه',
      '6m': '۶ ماهه',
      '12m': '۱۲ ماهه',
    } satisfies Record<DashboardRange, string>,
    kpis: {
      totalRevenue: 'درآمد کل',
      totalOrders: 'تعداد سفارش‌ها',
      activeCustomers: 'مشتریان فعال',
      fulfillmentRate: 'نرخ تکمیل سفارش',
      vsPrevious: 'نسبت به دوره قبل',
    },
    revenueChart: {
      title: 'روند درآمد',
      description: 'مجموع درآمد سفارش‌های غیرلغوشده در بازه انتخابی.',
      ariaLabel: 'نمودار روند درآمد در بازه انتخابی',
      seriesRevenue: 'درآمد',
      seriesOrders: 'سفارش‌ها',
      millionSuffix: ' م',
    },
    statusChart: {
      title: 'توزیع وضعیت سفارش‌ها',
      description: 'سهم هر وضعیت از کل سفارش‌های دوره.',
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
      stationery: 'لوازم‌التحریر',
    } satisfies Record<ProductCategory, string>,
    recentOrders: {
      title: 'سفارش‌های اخیر',
      description: 'آخرین سفارش‌های ثبت‌شده در سیستم.',
      viewAll: 'مشاهده همه',
      empty: 'سفارشی یافت نشد.',
    },
    lowStock: {
      title: 'موجودی کم و ناموجود',
      description: 'محصولاتی که به آستانه هشدار موجودی رسیده‌اند.',
      viewAll: 'مدیریت محصولات',
      outOfStock: 'ناموجود',
      inStockUnit: 'عدد',
      thresholdPrefix: 'حداقل مجاز:',
      progressLabel: (name: string) => `وضعیت موجودی ${name}`,
      empty: 'همه محصولات موجودی کافی دارند.',
    },
    error: {
      title: 'بارگذاری داشبورد ناموفق بود.',
      retry: 'تلاش مجدد',
    },
  },
  en: {
    description:
      'Overview of sales performance, order fulfillment, and inventory alerts.',
    quickOrder: 'Quick Order',
    rangeLabel: 'Report date range',
    ranges: {
      '30d': '30 days',
      '6m': '6 months',
      '12m': '12 months',
    } satisfies Record<DashboardRange, string>,
    kpis: {
      totalRevenue: 'Total Revenue',
      totalOrders: 'Total Orders',
      activeCustomers: 'Active Customers',
      fulfillmentRate: 'Fulfillment Rate',
      vsPrevious: 'vs previous period',
    },
    revenueChart: {
      title: 'Revenue Trend',
      description: 'Total revenue from non-cancelled orders across the period.',
      ariaLabel: 'Revenue trend chart for the selected period',
      seriesRevenue: 'Revenue',
      seriesOrders: 'Orders',
      millionSuffix: 'M',
    },
    statusChart: {
      title: 'Order Status Breakdown',
      description: 'Share of each status across total orders in the period.',
      ariaLabel: 'Donut chart of order status distribution',
      totalLabel: 'Orders',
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
      title: 'Recent Orders',
      description: 'Latest orders placed in the panel.',
      viewAll: 'View all',
      empty: 'No orders found.',
    },
    lowStock: {
      title: 'Low & Out of Stock',
      description: 'Products at or below their reorder threshold.',
      viewAll: 'Manage products',
      outOfStock: 'Out of stock',
      inStockUnit: 'left',
      thresholdPrefix: 'Threshold:',
      progressLabel: (name: string) => `Stock level for ${name}`,
      empty: 'All products are sufficiently stocked.',
    },
    error: {
      title: 'Failed to load dashboard data.',
      retry: 'Retry',
    },
  },
} as const

export function useDashboardCopy(locale: string) {
  return locale === 'en' ? dashboardMessages.en : dashboardMessages.fa
}
