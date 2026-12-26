import { type Locale, useDemoLocale } from '@/modules/Panel/i18n'

/** Every text of the Orders module, in both languages. */
const fa = {
  list: {
    description: 'سفارش‌های ثبت‌شده در پنل.',
    quickCreate: 'ثبت سریع',
    newOrder: 'سفارش جدید',
  },
  strip: {
    label: 'خلاصهٔ سفارش‌ها',
    all: 'همه',
  },
  fields: {
    code: 'کد سفارش',
    customer: 'مشتری',
    status: 'وضعیت',
    total: 'مبلغ',
    createdAt: 'تاریخ ثبت',
    note: 'دلیل لغو',
    items: 'اقلام',
    itemName: 'کالا',
    qty: 'تعداد',
    itemsCount: 'تعداد اقلام',
    search: 'جستجو',
    searchPlaceholder: 'کد یا نام مشتری',
  },
  columns: {
    code: 'کد',
    customer: 'مشتری',
    status: 'وضعیت',
    total: 'مبلغ',
    createdAt: 'تاریخ ثبت',
    actions: 'عملیات',
  },
  form: {
    cancel: 'انصراف',
    addItem: 'افزودن قلم',
    removeItem: (n: number) => `حذف ردیف ${n}`,
    quickCreateTitle: 'ثبت سریع سفارش',
  },
  validation: {
    code: 'قالب کد: ORD-1234',
    customer: 'نام مشتری حداقل ۳ حرف است',
    total: 'مبلغ را وارد کنید',
    totalPositive: 'مبلغ باید مثبت باشد',
    createdAt: 'تاریخ ثبت را انتخاب کنید',
    items: 'حداقل یک قلم اضافه کنید',
    note: 'دلیل لغو را بنویسید',
    itemName: 'نام کالا را وارد کنید',
    qty: 'تعداد را وارد کنید',
    qtyPositive: 'تعداد باید مثبت باشد',
  },
  rowActions: {
    view: (code: string) => `مشاهدهٔ ${code}`,
    remove: (code: string) => `حذف ${code}`,
    removeTitle: 'حذف سفارش',
    removeDescription: (code: string) =>
      `سفارش ${code} حذف شود؟ این کار برگشت‌پذیر نیست.`,
    removeConfirm: 'حذف',
  },
  bulk: {
    trigger: 'حذف',
    title: 'حذف گروهی',
    description: (count: string) => `${count} سفارش حذف شود؟`,
    confirm: 'حذف همه',
    separator: '، ',
  },
  detail: {
    title: (code: string) => `سفارش ${code}`,
    itemsEmpty: 'این سفارش قلمی ندارد',
    progress: 'مراحل سفارش',
    cancelledTitle: 'این سفارش لغو شده است',
  },
  steps: {
    pending: 'ثبت سفارش',
    paid: 'پرداخت',
    shipped: 'ارسال',
  },
  transitions: {
    pending: 'ثبت پرداخت',
    paid: 'ثبت ارسال',
  },
  toasts: {
    updated: 'سفارش ویرایش شد.',
    created: 'سفارش ثبت شد.',
    removed: 'سفارش حذف شد.',
    removedMany: 'سفارش‌ها حذف شدند.',
    statusChanged: 'وضعیت سفارش به‌روزرسانی شد.',
  },
}

const en: typeof fa = {
  list: {
    description: 'Orders placed in the panel.',
    quickCreate: 'Quick create',
    newOrder: 'New order',
  },
  strip: {
    label: 'Orders overview',
    all: 'All',
  },
  fields: {
    code: 'Order code',
    customer: 'Customer',
    status: 'Status',
    total: 'Total',
    createdAt: 'Order date',
    note: 'Cancellation reason',
    items: 'Items',
    itemName: 'Item',
    qty: 'Quantity',
    itemsCount: 'Items count',
    search: 'Search',
    searchPlaceholder: 'Code or customer',
  },
  columns: {
    code: 'Code',
    customer: 'Customer',
    status: 'Status',
    total: 'Total',
    createdAt: 'Order date',
    actions: 'Actions',
  },
  form: {
    cancel: 'Cancel',
    addItem: 'Add item',
    removeItem: (n) => `Remove row ${n}`,
    quickCreateTitle: 'Quick create order',
  },
  validation: {
    code: 'Code format: ORD-1234',
    customer: 'Customer name must be at least 3 characters',
    total: 'Enter the total',
    totalPositive: 'The total must be positive',
    createdAt: 'Pick the order date',
    items: 'Add at least one item',
    note: 'Write the cancellation reason',
    itemName: 'Enter the item name',
    qty: 'Enter the quantity',
    qtyPositive: 'The quantity must be positive',
  },
  rowActions: {
    view: (code) => `View ${code}`,
    remove: (code) => `Delete ${code}`,
    removeTitle: 'Delete order',
    removeDescription: (code) => `Delete order ${code}? This cannot be undone.`,
    removeConfirm: 'Delete',
  },
  bulk: {
    trigger: 'Delete',
    title: 'Bulk delete',
    description: (count) => `Delete ${count} order(s)?`,
    confirm: 'Delete all',
    separator: ', ',
  },
  detail: {
    title: (code) => `Order ${code}`,
    itemsEmpty: 'This order has no items',
    progress: 'Order progress',
    cancelledTitle: 'This order was cancelled',
  },
  steps: {
    pending: 'Placed',
    paid: 'Paid',
    shipped: 'Shipped',
  },
  transitions: {
    pending: 'Mark as paid',
    paid: 'Mark as shipped',
  },
  toasts: {
    updated: 'Order updated.',
    created: 'Order created.',
    removed: 'Order deleted.',
    removedMany: 'Orders deleted.',
    statusChanged: 'Order status updated.',
  },
}

export const ordersMessages: Record<Locale, typeof fa> = { fa, en }

export type OrdersMessages = typeof fa

export const getOrdersMessages = (locale: Locale): OrdersMessages =>
  ordersMessages[locale]

/** The active language and its Orders texts. */
export function useOrdersMessages() {
  const { locale } = useDemoLocale()
  return { locale, t: ordersMessages[locale] }
}
