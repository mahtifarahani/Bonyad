import type { Locale } from '@/modules/Panel/i18n'

export interface Question {
  id: string
  /** What the person asks. */
  ask: string
  /** The tool call a model would answer with. */
  call: Record<string, unknown>
  /** What the model says under the view. */
  reply: string
  /** The same, when the person may not see what they asked for. */
  deniedReply?: string
}

const fa: Question[] = [
  {
    id: 'sales',
    ask: 'فروش سی روز گذشته چطور بود؟',
    call: {
      title: 'فروش سی روز گذشته',
      range: 'last30Days',
      blocks: [
        { kind: 'stat', source: 'sales', compare: true },
        { kind: 'stat', source: 'orders', compare: true },
        { kind: 'chart', source: 'sales', by: 'day' },
      ],
    },
    reply: 'فروش و تعداد سفارش را با سی روز پیش از آن مقایسه کردم.',
  },
  {
    id: 'order',
    ask: 'سفارش ORD-1003 کجاست؟',
    call: { blocks: [{ kind: 'card', source: 'order', id: 'ORD-1003' }] },
    reply: 'این آخرین وضعیت سفارش است.',
  },
  {
    id: 'waiting',
    ask: 'کدام سفارش‌ها منتظر پرداخت‌اند؟',
    call: { blocks: [{ kind: 'list', source: 'waiting_orders' }] },
    reply: 'قدیمی‌ترین‌ها بالا هستند. از آن‌ها شروع کنید.',
  },
  {
    id: 'return',
    ask: 'مرجوعی را چطور ثبت و بررسی کنم؟',
    call: {
      title: 'بررسی یک مرجوعی',
      blocks: [
        {
          kind: 'steps',
          text: 'درخواست را از صف باز کنید | قدیمی‌ترین بالاست\nعکس و دلیل مشتری را ببینید\nتأیید یا رد کنید | برای رد، دلیل لازم است',
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'با تأیید شما پول به مشتری برمی‌گردد. اول مبلغ را بررسی کنید.',
        },
      ],
      actions: ['open_returns'],
    },
    reply: 'اگر خواستید از همین‌جا صف مرجوعی‌ها را باز کنید.',
  },
  {
    id: 'categories',
    ask: 'کدام دسته بیشتر می‌فروشد؟',
    call: {
      range: 'last30Days',
      blocks: [{ kind: 'chart', source: 'category_sales', by: 'category' }],
    },
    reply: 'این فروش هر دسته در سی روز گذشته است.',
    deniedReply:
      'شما به گزارش‌ها دسترسی ندارید. از منوی حساب، نقش را به ادمین کل تغییر دهید و دوباره بپرسید.',
  },
]

const en: Question[] = [
  {
    id: 'sales',
    ask: 'How were sales in the last 30 days?',
    call: {
      title: 'Sales, last 30 days',
      range: 'last30Days',
      blocks: [
        { kind: 'stat', source: 'sales', compare: true },
        { kind: 'stat', source: 'orders', compare: true },
        { kind: 'chart', source: 'sales', by: 'day' },
      ],
    },
    reply: 'I compared sales and orders with the 30 days before.',
  },
  {
    id: 'order',
    ask: 'Where is order ORD-1003?',
    call: { blocks: [{ kind: 'card', source: 'order', id: 'ORD-1003' }] },
    reply: 'This is where the order is now.',
  },
  {
    id: 'waiting',
    ask: 'Which orders are waiting for payment?',
    call: { blocks: [{ kind: 'list', source: 'waiting_orders' }] },
    reply: 'The oldest are at the top. Start with those.',
  },
  {
    id: 'return',
    ask: 'How do I handle a return?',
    call: {
      title: 'Handle a return',
      blocks: [
        {
          kind: 'steps',
          text: 'Open the request from the queue | The oldest is at the top\nLook at the photo and the reason\nApprove or reject it | A rejection needs a reason',
        },
        {
          kind: 'note',
          tone: 'warning',
          text: 'Approving sends the money back to the customer. Check the amount first.',
        },
      ],
      actions: ['open_returns'],
    },
    reply: 'You can open the returns queue from here.',
  },
  {
    id: 'categories',
    ask: 'Which category sells the most?',
    call: {
      range: 'last30Days',
      blocks: [{ kind: 'chart', source: 'category_sales', by: 'category' }],
    },
    reply: 'These are the sales of each category in the last 30 days.',
    deniedReply:
      'You have no access to reports. Switch to Super Admin in the account menu and ask again.',
  },
]

/** The sample questions with the answers a model would give. */
export const QUESTIONS: Record<Locale, Question[]> = { fa, en }
