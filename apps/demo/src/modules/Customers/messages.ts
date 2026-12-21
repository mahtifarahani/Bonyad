import type { Locale } from '@/modules/Panel/i18n'

/** Every text of the Customers module, per locale. */
export const customerMessages = {
  fa: {
    listDescription: 'مشتریان فروشگاه، سطح و سابقهٔ خرید آن‌ها.',
    newCustomer: 'مشتری جدید',
    editCustomer: 'ویرایش مشتری',
    createTitle: 'مشتری جدید',
    editTitle: 'ویرایش مشتری',
    edit: 'ویرایش',
    view: 'مشاهده',
    delete: 'حذف',
    deleteAll: 'حذف همه',
    bulkDeleteTitle: 'حذف گروهی',
    // table
    customer: 'مشتری',
    city: 'شهر',
    tier: 'سطح',
    active: 'فعال',
    ordersCount: 'تعداد سفارش',
    totalSpent: 'مجموع خرید',
    joinedAt: 'تاریخ عضویت',
    actions: 'عملیات',
    // filters
    search: 'جستجو',
    searchPlaceholder: 'نام، ایمیل، تلفن یا شهر',
    // form
    name: 'نام (فارسی)',
    nameEn: 'نام (انگلیسی)',
    email: 'ایمیل',
    phone: 'تلفن',
    notes: 'یادداشت',
    activeLabel: 'مشتری فعال است',
    activeDescription: 'مشتری غیرفعال نمی‌تواند سفارش ثبت کند.',
    cityPlaceholder: 'شهر را جستجو کنید',
    cancel: 'انصراف',
    // validation
    nameRequired: 'نام را وارد کنید',
    nameEnRequired: 'نام انگلیسی را وارد کنید',
    emailInvalid: 'ایمیل معتبر نیست',
    phoneInvalid: 'شمارهٔ تلفن معتبر نیست',
    cityRequired: 'شهر را انتخاب کنید',
    // mutations
    created: 'مشتری ثبت شد.',
    updated: 'مشتری ویرایش شد.',
    removed: 'مشتری حذف شد.',
    removedMany: 'مشتریان حذف شدند.',
    // detail
    overview: 'نمای کلی',
    contact: 'اطلاعات تماس',
    lifetime: 'آمار خرید',
    noNotes: 'یادداشتی ثبت نشده است.',
    activeBadge: 'فعال',
    inactiveBadge: 'غیرفعال',
    // orders tab
    orderCode: 'کد سفارش',
    orderStatus: 'وضعیت',
    orderTotal: 'مبلغ',
    orderDate: 'تاریخ ثبت',
    noOrders: 'این مشتری هنوز سفارشی ندارد',
    viewOrder: (code: string) => `مشاهدهٔ ${code}`,
    editName: (name: string) => `ویرایش ${name}`,
    viewName: (name: string) => `مشاهدهٔ ${name}`,
    deleteName: (name: string) => `حذف ${name}`,
    deleteDescription: (name: string) =>
      `${name} حذف شود؟ این کار برگشت‌پذیر نیست.`,
    bulkDescription: (count: string) => `${count} مشتری حذف شود؟`,
  },
  en: {
    listDescription: 'Store customers, their tier and purchase history.',
    newCustomer: 'New customer',
    editCustomer: 'Edit customer',
    createTitle: 'New customer',
    editTitle: 'Edit customer',
    edit: 'Edit',
    view: 'View',
    delete: 'Delete',
    deleteAll: 'Delete all',
    bulkDeleteTitle: 'Bulk delete',
    customer: 'Customer',
    city: 'City',
    tier: 'Tier',
    active: 'Active',
    ordersCount: 'Orders',
    totalSpent: 'Total spent',
    joinedAt: 'Joined',
    actions: 'Actions',
    search: 'Search',
    searchPlaceholder: 'Name, email, phone or city',
    name: 'Name (Persian)',
    nameEn: 'Name (English)',
    email: 'Email',
    phone: 'Phone',
    notes: 'Notes',
    activeLabel: 'Customer is active',
    activeDescription: 'An inactive customer cannot place orders.',
    cityPlaceholder: 'Search for a city',
    cancel: 'Cancel',
    nameRequired: 'Enter the name',
    nameEnRequired: 'Enter the English name',
    emailInvalid: 'The email is not valid',
    phoneInvalid: 'The phone number is not valid',
    cityRequired: 'Pick a city',
    created: 'Customer created.',
    updated: 'Customer updated.',
    removed: 'Customer deleted.',
    removedMany: 'Customers deleted.',
    overview: 'Overview',
    contact: 'Contact',
    lifetime: 'Lifetime',
    noNotes: 'No notes yet.',
    activeBadge: 'Active',
    inactiveBadge: 'Inactive',
    orderCode: 'Order',
    orderStatus: 'Status',
    orderTotal: 'Total',
    orderDate: 'Date',
    noOrders: 'This customer has no orders yet',
    viewOrder: (code: string) => `View ${code}`,
    editName: (name: string) => `Edit ${name}`,
    viewName: (name: string) => `View ${name}`,
    deleteName: (name: string) => `Delete ${name}`,
    deleteDescription: (name: string) =>
      `Delete ${name}? This cannot be undone.`,
    bulkDescription: (count: string) => `Delete ${count} customers?`,
  },
} as const satisfies Record<Locale, Record<string, unknown>>

export const customerText = (locale: Locale) => customerMessages[locale]

/** A customer's name in the locale. */
export const customerName = (
  customer: { name: string; nameEn: string },
  locale: Locale,
) => (locale === 'en' ? customer.nameEn : customer.name)

/** A customer's city in the locale. */
export const customerCity = (
  customer: { city: string; cityEn: string },
  locale: Locale,
) => (locale === 'en' ? customer.cityEn : customer.city)

/** A customer's notes in the locale. */
export const customerNotes = (
  customer: { notes: string; notesEn: string },
  locale: Locale,
) => (locale === 'en' ? customer.notesEn : customer.notes)
