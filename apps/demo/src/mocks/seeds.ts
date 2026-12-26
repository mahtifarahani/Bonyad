import type { LogLevel, LogSource, ProductCategory } from './db'

/** The demo shop's fixed texts. `db.ts` turns them into orders, customers, products and logs. */

export const customerNames = [
  { fa: 'علی رضایی', en: 'Ali Rezaei' },
  { fa: 'مریم احمدی', en: 'Maryam Ahmadi' },
  { fa: 'رضا کریمی', en: 'Reza Karimi' },
  { fa: 'سارا محمدی', en: 'Sara Mohammadi' },
  { fa: 'حسین نوری', en: 'Hossein Nouri' },
  { fa: 'نگار حسینی', en: 'Negar Hosseini' },
  { fa: 'امیرحسین مرادی', en: 'Amirhossein Moradi' },
  { fa: 'فاطمه صادقی', en: 'Fatemeh Sadeghi' },
  { fa: 'پویا جعفری', en: 'Pouya Jafari' },
  { fa: 'زهرا موسوی', en: 'Zahra Mousavi' },
  { fa: 'کیانوش باقری', en: 'Kianoosh Bagheri' },
  { fa: 'الهام شریفی', en: 'Elham Sharifi' },
  { fa: 'سهراب طاهری', en: 'Sohrab Taheri' },
  { fa: 'مینا قاسمی', en: 'Mina Ghasemi' },
  { fa: 'فرهاد امینی', en: 'Farhad Amini' },
  { fa: 'شیرین اکبری', en: 'Shirin Akbari' },
  { fa: 'بهرام یزدانی', en: 'Bahram Yazdani' },
  { fa: 'لیلا رستمی', en: 'Leila Rostami' },
  { fa: 'آرش کاظمی', en: 'Arash Kazemi' },
  { fa: 'پریسا نجفی', en: 'Parisa Najafi' },
  { fa: 'کامران فرهادی', en: 'Kamran Farhadi' },
  { fa: 'سمیرا بهرامی', en: 'Samira Bahrami' },
  { fa: 'مهران سلطانی', en: 'Mehran Soltani' },
  { fa: 'نازنین عباسی', en: 'Nazanin Abbasi' },
  { fa: 'سیاوش رحیمی', en: 'Siavash Rahimi' },
  { fa: 'یاسمن حیدری', en: 'Yasaman Heydari' },
  { fa: 'بابک میرزایی', en: 'Babak Mirzaei' },
  { fa: 'هانیه قربانی', en: 'Hanieh Ghorbani' },
  { fa: 'داریوش کیانی', en: 'Dariush Kiani' },
  { fa: 'ترانه افشار', en: 'Taraneh Afshar' },
  { fa: 'نوید ابراهیمی', en: 'Navid Ebrahimi' },
  { fa: 'ریحانه زارعی', en: 'Reyhaneh Zarei' },
  { fa: 'شهاب ملکی', en: 'Shahab Maleki' },
  { fa: 'آیدا نصیری', en: 'Aida Nasiri' },
  { fa: 'سینا حاتمی', en: 'Sina Hatami' },
  { fa: 'مهسا داوودی', en: 'Mahsa Davoudi' },
  { fa: 'کاوه شفیعی', en: 'Kaveh Shafiei' },
  { fa: 'الناز پاکزاد', en: 'Elnaz Pakzad' },
  { fa: 'امید وحیدی', en: 'Omid Vahidi' },
  { fa: 'رویا سهرابی', en: 'Roya Sohrabi' },
  { fa: 'میلاد خسروی', en: 'Milad Khosravi' },
  { fa: 'غزل توکلی', en: 'Ghazal Tavakoli' },
  { fa: 'پیمان اسدی', en: 'Peyman Asadi' },
  { fa: 'نرگس یوسفی', en: 'Narges Yousefi' },
  { fa: 'حامد شجاعی', en: 'Hamed Shojaei' },
  { fa: 'بهاره منصوری', en: 'Bahareh Mansouri' },
  { fa: 'یاشار صالحی', en: 'Yashar Salehi' },
  { fa: 'ملیکا رنجبر', en: 'Melika Ranjbar' },
] as const

/** Each city with one plausible street, for shipping addresses. */
export const cities = [
  {
    fa: 'تهران',
    en: 'Tehran',
    streetFa: 'خیابان ولیعصر',
    streetEn: 'Valiasr St',
  },
  {
    fa: 'اصفهان',
    en: 'Isfahan',
    streetFa: 'خیابان چهارباغ',
    streetEn: 'Chaharbagh St',
  },
  {
    fa: 'شیراز',
    en: 'Shiraz',
    streetFa: 'بلوار چمران',
    streetEn: 'Chamran Blvd',
  },
  {
    fa: 'مشهد',
    en: 'Mashhad',
    streetFa: 'بلوار سجاد',
    streetEn: 'Sajjad Blvd',
  },
  {
    fa: 'تبریز',
    en: 'Tabriz',
    streetFa: 'خیابان آبرسان',
    streetEn: 'Abresan St',
  },
  {
    fa: 'کرج',
    en: 'Karaj',
    streetFa: 'بلوار طالقانی',
    streetEn: 'Taleghani Blvd',
  },
] as const

export const cancelReasons = [
  { fa: 'مشتری انصراف داد.', en: 'Cancelled by the customer.' },
  {
    fa: 'پرداخت در مهلت مقرر انجام نشد.',
    en: 'Payment did not arrive in time.',
  },
  { fa: 'کالا در انبار موجود نبود.', en: 'The item was out of stock.' },
  { fa: 'سفارش تکراری بود.', en: 'It was a duplicate order.' },
] as const

export const catalog: Array<{
  name: string
  nameEn: string
  category: ProductCategory
  price: number
  description: string
  descriptionEn: string
}> = [
  {
    name: 'کتاب سیستم‌های طراحی مدرن',
    nameEn: 'Modern Design Systems Book',
    category: 'books',
    price: 420_000,
    description: 'راهنمای جامع طراحی کامپوننت‌ها و توکن‌های رنگی.',
    descriptionEn:
      'A complete guide to component architecture and design tokens.',
  },
  {
    name: 'هدفون استودیویی بی‌سیم',
    nameEn: 'Wireless Studio Headphones',
    category: 'audio',
    price: 4_850_000,
    description: 'حذف نویز فعال با ۴۰ ساعت شارژدهی.',
    descriptionEn: 'Active noise cancellation with 40 hours of battery life.',
  },
  {
    name: 'ماگ سرامیکی دست‌ساز',
    nameEn: 'Handmade Ceramic Mug',
    category: 'accessories',
    price: 290_000,
    description: 'لعاب مات و مقاوم با فرم ساده.',
    descriptionEn: 'A durable matte glaze in a simple shape.',
  },
  {
    name: 'دفترچهٔ نقطه‌ای جلدچرمی',
    nameEn: 'Leather Dotted Notebook',
    category: 'stationery',
    price: 240_000,
    description: 'کاغذ ۱۲۰ گرمی، مناسب خودنویس و طراحی.',
    descriptionEn: '120 gsm paper that suits fountain pens and sketching.',
  },
  {
    name: 'کتاب معماری فرانت‌اند',
    nameEn: 'Frontend Architecture Book',
    category: 'books',
    price: 510_000,
    description: 'الگوهای ساخت، تست و نگهداری برنامه‌های بزرگ.',
    descriptionEn: 'Patterns for building, testing and maintaining large apps.',
  },
  {
    name: 'میکروفون پادکست',
    nameEn: 'Podcast Microphone',
    category: 'audio',
    price: 3_600_000,
    description: 'ضبط شفاف صدا با فیلتر پاپ داخلی.',
    descriptionEn: 'Clear voice recording with a built-in pop filter.',
  },
  {
    name: 'پایهٔ لپ‌تاپ آلومینیومی',
    nameEn: 'Aluminium Laptop Stand',
    category: 'accessories',
    price: 1_250_000,
    description: 'زاویهٔ راحت برای گردن و خنک‌شدن بهتر لپ‌تاپ.',
    descriptionEn: 'A comfortable viewing angle and better airflow.',
  },
  {
    name: 'ست روان‌نویس فنی',
    nameEn: 'Technical Fineliner Set',
    category: 'stationery',
    price: 380_000,
    description: 'جوهر ضدآب و زودخشک در چهار رنگ.',
    descriptionEn: 'Waterproof, quick-drying ink in four colours.',
  },
  {
    name: 'اسپیکر رومیزی چوبی',
    nameEn: 'Wooden Desktop Speaker',
    category: 'audio',
    price: 2_900_000,
    description: 'صدای متعادل در بدنهٔ چوب گردو.',
    descriptionEn: 'Balanced sound in a walnut enclosure.',
  },
  {
    name: 'پد میز چرمی',
    nameEn: 'Leather Desk Mat',
    category: 'accessories',
    price: 680_000,
    description: 'سطح بزرگ و ضدلغزش برای کیبورد و ماوس.',
    descriptionEn: 'A large non-slip surface for keyboard and mouse.',
  },
  {
    name: 'کتاب تایپوگرافی فارسی',
    nameEn: 'Persian Typography Book',
    category: 'books',
    price: 460_000,
    description: 'اصول هم‌نشینی فونت فارسی و لاتین در وب.',
    descriptionEn: 'How Persian and Latin type sit together on the web.',
  },
  {
    name: 'تقویم رومیزی جلالی',
    nameEn: 'Jalali Desk Calendar',
    category: 'stationery',
    price: 195_000,
    description: 'تقویم دوزبانه با پایهٔ چوبی.',
    descriptionEn: 'A bilingual calendar on a wooden stand.',
  },
  {
    name: 'کتاب روان‌شناسی رنگ',
    nameEn: 'Psychology of Colour Book',
    category: 'books',
    price: 350_000,
    description: 'اثر رنگ بر تصمیم و احساس، با مثال‌های واقعی.',
    descriptionEn: 'How colour shapes decisions and mood, with real examples.',
  },
  {
    name: 'ایرفون بی‌سیم سبک',
    nameEn: 'Lightweight Wireless Earbuds',
    category: 'audio',
    price: 1_980_000,
    description: 'مناسب مکالمه و پیاده‌روی، با کیس شارژ کوچک.',
    descriptionEn: 'Made for calls and walks, with a small charging case.',
  },
  {
    name: 'چراغ مطالعهٔ تاشو',
    nameEn: 'Folding Desk Lamp',
    category: 'accessories',
    price: 940_000,
    description: 'سه دمای نور و تنظیم لمسی روشنایی.',
    descriptionEn: 'Three colour temperatures and touch dimming.',
  },
  {
    name: 'خودنویس بدنه‌فلزی',
    nameEn: 'Metal Fountain Pen',
    category: 'stationery',
    price: 870_000,
    description: 'نوک متوسط و مخزن قابل پر کردن.',
    descriptionEn: 'A medium nib and a refillable converter.',
  },
  {
    name: 'کتاب داستان‌گویی با داده',
    nameEn: 'Storytelling with Data Book',
    category: 'books',
    price: 395_000,
    description: 'از جدول خام تا نموداری که حرف می‌زند.',
    descriptionEn: 'From a raw table to a chart that makes its point.',
  },
  {
    name: 'کارت صدای قابل حمل',
    nameEn: 'Portable Audio Interface',
    category: 'audio',
    price: 5_400_000,
    description: 'دو ورودی میکروفون با تأخیر بسیار کم.',
    descriptionEn: 'Two microphone inputs with very low latency.',
  },
  {
    name: 'کیف ابزار رومیزی',
    nameEn: 'Desk Organiser Pouch',
    category: 'accessories',
    price: 520_000,
    description: 'جای کابل، قلم و لوازم کوچک.',
    descriptionEn: 'Room for cables, pens and small tools.',
  },
  {
    name: 'پلنر هفتگی بدون تاریخ',
    nameEn: 'Undated Weekly Planner',
    category: 'stationery',
    price: 310_000,
    description: 'از هر هفته‌ای که خواستید شروع کنید.',
    descriptionEn: 'Start from any week you like.',
  },
  {
    name: 'کتاب نوشتن برای رابط کاربری',
    nameEn: 'Interface Writing Book',
    category: 'books',
    price: 330_000,
    description: 'پیام‌های کوتاه و روشن برای دکمه، خطا و فرم.',
    descriptionEn: 'Short, clear words for buttons, errors and forms.',
  },
  {
    name: 'رادیو رومیزی کلاسیک',
    nameEn: 'Classic Desktop Radio',
    category: 'audio',
    price: 2_350_000,
    description: 'ظاهر قدیمی با اتصال بلوتوث.',
    descriptionEn: 'A vintage look with a Bluetooth connection.',
  },
  {
    name: 'بطری آب عایق',
    nameEn: 'Insulated Water Bottle',
    category: 'accessories',
    price: 640_000,
    description: 'نوشیدنی را ۱۲ ساعت سرد نگه می‌دارد.',
    descriptionEn: 'Keeps a drink cold for 12 hours.',
  },
  {
    name: 'بستهٔ کاغذ یادداشت',
    nameEn: 'Sticky Note Pack',
    category: 'stationery',
    price: 120_000,
    description: 'شش رنگ ملایم، ۱۰۰ برگ از هرکدام.',
    descriptionEn: 'Six soft colours, 100 sheets of each.',
  },
]

/** Log messages, where `{n}` is an order number and `{who}` a member of the team. */
export const logEvents: Array<{
  level: LogLevel
  source: LogSource
  fa: string
  en: string
}> = [
  {
    level: 'info',
    source: 'orders',
    fa: 'سفارش {n} ثبت شد',
    en: 'Order {n} was placed',
  },
  {
    level: 'info',
    source: 'payments',
    fa: 'پرداخت سفارش {n} تأیید شد',
    en: 'Payment for order {n} was confirmed',
  },
  {
    level: 'info',
    source: 'auth',
    fa: '{who} وارد پنل شد',
    en: '{who} signed in',
  },
  {
    level: 'warn',
    source: 'inventory',
    fa: 'موجودی «ماگ سرامیکی دست‌ساز» به آستانهٔ هشدار رسید',
    en: 'Stock of “Handmade Ceramic Mug” reached its alert level',
  },
  {
    level: 'info',
    source: 'orders',
    fa: 'سفارش {n} تحویل پست شد',
    en: 'Order {n} was handed to the courier',
  },
  {
    level: 'error',
    source: 'payments',
    fa: 'درگاه بانک به سفارش {n} پاسخ نداد',
    en: 'The bank gateway did not answer for order {n}',
  },
  {
    level: 'info',
    source: 'system',
    fa: 'پشتیبان‌گیری روزانه کامل شد',
    en: 'The daily backup finished',
  },
  {
    level: 'warn',
    source: 'auth',
    fa: 'سه تلاش ناموفق برای ورود با حساب {who}',
    en: 'Three failed sign-in attempts for {who}',
  },
  {
    level: 'info',
    source: 'inventory',
    fa: 'موجودی ۱۲ محصول به‌روزرسانی شد',
    en: 'Stock of 12 products was updated',
  },
  {
    level: 'error',
    source: 'system',
    fa: 'ارسال پیامک سفارش {n} ناموفق بود',
    en: 'Sending the text message for order {n} failed',
  },
  {
    level: 'info',
    source: 'payments',
    fa: 'مبلغ سفارش {n} به مشتری برگشت',
    en: 'Order {n} was refunded',
  },
  {
    level: 'warn',
    source: 'system',
    fa: 'پاسخ سرویس پست بیش از پنج ثانیه طول کشید',
    en: 'The courier service took more than five seconds to answer',
  },
]

export const teamNames = [
  { fa: 'نیما کاظمی', en: 'Nima Kazemi' },
  { fa: 'مهدی فراهانی', en: 'Mahdi Farahani' },
  { fa: 'سارا محمدی', en: 'Sara Mohammadi' },
] as const
