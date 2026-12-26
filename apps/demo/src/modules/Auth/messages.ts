import type { Locale } from '@/modules/Panel/i18n'

export const authMessages = {
  fa: {
    brandName: 'بنیاد',
    brandTagline: 'پایهٔ متن‌باز رابط کاربری و پنل مدیریت برای اپلیکیشن‌های ری‌اکت',
    highlights: [
      {
        title: 'فارسی و انگلیسی، راست‌به‌چپ و چپ‌به‌راست',
        description:
          'تقویم جلالی، ارقام و واحد پول جدا از جهت نوشتار تنظیم می‌شوند.',
      },
      {
        title: 'روی TanStack و shadcn/ui',
        description: 'مسیرها، جدول‌ها و فرم‌ها بدون پنهان‌کردن API اصلی TanStack.',
      },
      {
        title: 'دسترس‌پذیر از روز اول',
        description:
          'پشتیبانی کامل کیبورد، کلیدهای میانبر و استاندارد WCAG 2.2 AA.',
      },
    ],
    switchLang: 'Switch to English',
    heading: 'ورود به پنل نمونه',
    subheading:
      'برای ادامه، ایمیل و رمز عبور خود را وارد کنید یا یکی از نقش‌های نمونه را برگزینید.',
    otpHeading: 'تأیید کد یک‌بارمصرف',
    otpSubheading: (email: string) =>
      `کد شش‌رقمی ارسال‌شده به ${email} را وارد کنید.`,
    demoNoticeTitle: 'این یک محیط نمایشی است',
    demoNoticeBody:
      'هر ایمیل و رمز عبور (حداقل ۴ نویسه) و هر کد ۶ رقمی پذیرفته می‌شود.',
    emailLabel: 'ایمیل',
    emailPlaceholder: 'nima@bonyad.example',
    passwordLabel: 'رمز عبور',
    passwordPlaceholder: 'حداقل ۴ نویسه',
    continue: 'ادامه',
    otpLabel: 'کد تأیید ۶ رقمی',
    otpHelp: 'هر عدد ۶ رقمی (با صفحهٔ کلید فارسی یا انگلیسی) کار می‌کند.',
    verify: 'ورود به پنل',
    changeEmail: 'تغییر ایمیل',
    resendIn: (seconds: string) => `ارسال دوباره تا ${seconds} ثانیه دیگر`,
    resendNow: 'ارسال دوبارهٔ کد',
    resentNotice: 'کد نمونه دوباره ارسال شد.',
    quickDivider: 'یا ورود یک‌کلیکی با نقش نمونه',
    enterAs: (role: string) => `ورود به‌عنوان ${role}`,
    validation: {
      invalidEmail: 'یک ایمیل معتبر وارد کنید.',
      passwordMin: 'رمز عبور باید حداقل ۴ نویسه داشته باشد.',
      otpLength: 'کد تأیید باید دقیقاً ۶ رقم باشد.',
    },
  },
  en: {
    brandName: 'Bonyad',
    brandTagline:
      'Open-source UI kit and admin panel foundation for React apps',
    highlights: [
      {
        title: 'Bilingual, RTL and LTR decoupled',
        description:
          'Jalali & Gregorian calendars, digits, and currencies configured independently of direction.',
      },
      {
        title: 'Built on TanStack & shadcn/ui',
        description:
          'Router, Table, Form, and Query exposed directly without leaky abstractions.',
      },
      {
        title: 'Accessible by default',
        description:
          'Full keyboard navigation, discoverable hotkeys, and WCAG 2.2 AA contrast.',
      },
    ],
    switchLang: 'تغییر زبان به فارسی',
    heading: 'Sign in to the demo panel',
    subheading:
      'Enter your credentials to try the two-step flow, or jump straight in with a demo role.',
    otpHeading: 'Enter verification code',
    otpSubheading: (email: string) =>
      `Enter the 6-digit code sent to ${email}.`,
    demoNoticeTitle: 'Interactive demo environment',
    demoNoticeBody:
      'Any email, any password (4+ chars), and any 6-digit code will sign you in.',
    emailLabel: 'Email',
    emailPlaceholder: 'nima@bonyad.example',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 4 characters',
    continue: 'Continue',
    otpLabel: '6-digit verification code',
    otpHelp: 'Any 6 digits work (Latin or Persian numerals).',
    verify: 'Sign in',
    changeEmail: 'Change email',
    resendIn: (seconds: string) => `Resend code in ${seconds}s`,
    resendNow: 'Resend code',
    resentNotice: 'A fresh demo code has been sent.',
    quickDivider: 'Or one-press sign-in as a demo role',
    enterAs: (role: string) => `Sign in as ${role}`,
    validation: {
      invalidEmail: 'Enter a valid email address.',
      passwordMin: 'Use at least 4 characters.',
      otpLength: 'Enter all 6 digits.',
    },
  },
} as const

export const getAuthMessages = (locale: Locale) => authMessages[locale]
