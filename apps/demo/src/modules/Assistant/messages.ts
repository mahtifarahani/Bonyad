import { type Locale, useDemoLocale } from '@/modules/Panel/i18n'

/** Every text of the Assistant module, in both languages. */
const fa = {
  description:
    'مدل فقط می‌گوید چه چیزی نشان داده شود. پنل با دسترسی همین کاربر داده را می‌آورد و می‌کشد.',
  scripted:
    'اینجا مدلی در کار نیست: پاسخ‌ها از پیش نوشته شده‌اند، ولی داده‌ها همان داده‌های پنل‌اند.',
  emptyTitle: 'یک سؤال را انتخاب کنید',
  questions: 'سؤال‌های نمونه',
  conversation: 'گفت‌وگو',
  you: 'شما',
  assistant: 'دستیار',
  modelSent: 'آنچه مدل فرستاد',
  modelRead: 'آنچه مدل پس گرفت',
  behindScenes: 'پشت صحنه',
  clear: 'گفت‌وگوی تازه',
  openOrder: 'باز کردن سفارش',
  progress: 'مسیر سفارش',
  cancelled: 'این سفارش لغو شده است.',
  steps: {
    pending: 'سفارش ثبت شد',
    paid: 'پرداخت شد',
    shipped: 'ارسال شد',
  },
}

const en: typeof fa = {
  description:
    'The model only names what to show. The panel loads the data with this user’s access and draws it.',
  scripted:
    'There is no model here: the answers are written in advance, but the data is the panel’s own.',
  emptyTitle: 'Pick a question',
  questions: 'Sample questions',
  conversation: 'Conversation',
  you: 'You',
  assistant: 'Assistant',
  modelSent: 'What the model sent',
  modelRead: 'What the model got back',
  behindScenes: 'Behind the scenes',
  clear: 'New conversation',
  openOrder: 'Open order',
  progress: 'Order progress',
  cancelled: 'This order was cancelled.',
  steps: {
    pending: 'Order placed',
    paid: 'Paid',
    shipped: 'Shipped',
  },
}

const MESSAGES: Record<Locale, typeof fa> = { fa, en }

export function useAssistantMessages() {
  const { locale } = useDemoLocale()
  return { locale, t: MESSAGES[locale] }
}
