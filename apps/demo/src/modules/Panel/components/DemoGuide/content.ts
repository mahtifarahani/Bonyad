import type { LinkProps } from '@tanstack/react-router'

export const REPOSITORY_URL = 'https://github.com/mahtifarahani/Bonyad'

/** The source of a demo folder or file, e.g. `modules/Orders`. */
export const sourceUrl = (path: string) =>
  `${REPOSITORY_URL}/tree/development/apps/demo/src/${path}`

interface GuideStep {
  to: LinkProps['to']
  source: string
  title: { fa: string; en: string }
  text: { fa: string; en: string }
}

/** What to try in the demo, and the code behind each part. */
export const GUIDE_STEPS: GuideStep[] = [
  {
    to: '/orders',
    source: 'modules/Orders',
    title: {
      fa: 'فهرستی که در نشانی می‌ماند',
      en: 'A list that lives in the URL',
    },
    text: {
      fa: 'فیلتر و مرتب کنید، بعد نشانی را برای کسی بفرستید. نمای تخته هم همان سفارش‌هاست.',
      en: 'Filter and sort, then share the address. The board view shows the same orders.',
    },
  },
  {
    to: '/orders/new',
    source: 'modules/Orders/components/OrderForm',
    title: {
      fa: 'خطای سرور روی فیلد خودش',
      en: 'Server errors on their field',
    },
    text: {
      fa: 'سفارشی با کد ORD-1000 ثبت کنید. این کد تکراری است و سرور آن را نمی‌پذیرد.',
      en: 'Save an order with the code ORD-1000. It is taken, so the server refuses it.',
    },
  },
  {
    to: '/returns',
    source: 'modules/Returns',
    title: { fa: 'صف کاری با صفحه‌کلید', en: 'A work queue on the keyboard' },
    text: {
      fa: 'با J و K بین درخواست‌ها بروید و با A و R تصمیم بگیرید. کلید ؟ همهٔ میانبرها را نشان می‌دهد.',
      en: 'Move with J and K, decide with A and R. Press ? for every shortcut.',
    },
  },
  {
    to: '/discounts/new',
    source: 'modules/Discounts',
    title: { fa: 'فرم بلند، همه نوع فیلد', en: 'A long form with every field' },
    text: {
      fa: 'فیلدهای وابسته، بازهٔ تاریخ جلالی، پیش‌نمایش زنده و هشدار پیش از ترک صفحه.',
      en: 'Dependent fields, a date range, a live preview and a warning before you leave.',
    },
  },
  {
    to: '/reports',
    source: 'modules/Panel/auth.ts',
    title: { fa: 'دسترسی بر اساس نقش', en: 'Access by role' },
    text: {
      fa: 'مدیر فروشگاه گزارش‌ها را نمی‌بیند. از منوی حساب، نقش را به ادمین کل تغییر دهید.',
      en: 'A store manager can’t open Reports. Switch to Super Admin in the account menu.',
    },
  },
  {
    to: '/assistant',
    source: 'modules/Assistant',
    title: { fa: 'دستیاری که صفحه می‌سازد', en: 'An assistant that shows UI' },
    text: {
      fa: 'سؤالی را بزنید: مدل فقط می‌گوید چه چیزی نشان داده شود، پنل داده را می‌آورد و می‌کشد.',
      en: 'Ask a question: the model only names what to show, the panel loads the data and draws it.',
    },
  },
]
