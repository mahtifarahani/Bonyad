import type { Locale } from '@/modules/Panel/i18n'

export const logsMessages = {
  fa: {
    description: 'رویدادهای سیستم، جدیدترین اول.',
    filters: {
      search: 'جستجو',
      searchPlaceholder: 'جستجو در پیام، عامل یا شناسه…',
      level: 'سطح',
      source: 'منبع',
      createdAt: 'بازهٔ زمانی',
    },
    columns: {
      id: 'شناسه',
      level: 'سطح',
      source: 'منبع',
      message: 'پیام',
      actor: 'عامل',
      time: 'زمان',
      actions: 'عملیات',
      viewDetails: (id: number) =>
        `جزئیات رویداد ${id.toLocaleString('fa-IR')}`,
    },
    sheet: {
      title: (id: string) => `رویداد ${id}`,
      actor: 'عامل',
      source: 'منبع',
      time: 'زمان ثبت',
      requestId: 'شناسهٔ درخواست',
      duration: 'مدت پاسخ',
      ms: (value: string) => `${value} میلی‌ثانیه`,
      relatedOrder: 'سفارش مرتبط',
      trace: 'زمان هر مرحله',
      step: 'مرحله',
      failedAt: (step: string, time: string) =>
        `مرحلهٔ \u2068${step}\u2069 بعد از ${time} ناموفق شد.`,
      payload: 'بدنهٔ JSON رویداد',
      copy: 'کپی JSON',
      copied: 'کپی شد',
      copyFailed: 'کپی ناموفق بود.',
      retry: 'تلاش دوباره',
    },
  },
  en: {
    description: 'System events, newest first.',
    filters: {
      search: 'Search',
      searchPlaceholder: 'Search message, actor, or ID…',
      level: 'Level',
      source: 'Source',
      createdAt: 'Date range',
    },
    columns: {
      id: 'ID',
      level: 'Level',
      source: 'Source',
      message: 'Message',
      actor: 'Actor',
      time: 'Time',
      actions: 'Actions',
      viewDetails: (id: number) =>
        `Details of event ${id.toLocaleString('en-US')}`,
    },
    sheet: {
      title: (id: string) => `Event #${id}`,
      actor: 'Actor',
      source: 'Source',
      time: 'Recorded at',
      requestId: 'Request ID',
      duration: 'Duration',
      ms: (value: string) => `${value} ms`,
      relatedOrder: 'Related order',
      trace: 'Time per step',
      step: 'Step',
      failedAt: (step: string, time: string) => `${step} failed after ${time}.`,
      payload: 'JSON payload',
      copy: 'Copy JSON',
      copied: 'Copied',
      copyFailed: 'Could not copy.',
      retry: 'Try again',
    },
  },
} as const

export const getLogsMessages = (locale: Locale) => logsMessages[locale]
