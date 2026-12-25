import {
  fieldBindings,
  STATIC_DATA_SUMMARY,
  type RavandKnowledge,
} from './knowledge.js'

export const SEARCH_KINDS = [
  'recipe',
  'export',
  'field',
  'staticData',
  'pageIdea',
] as const

interface SearchEntry {
  kind: (typeof SEARCH_KINDS)[number]
  id: string
  title: string
  module?: string
  summary: string
  nextTool: 'ravand_get_recipe' | 'ravand_get_api' | 'ravand_get_page_ideas'
}

export interface SearchMatch extends SearchEntry {
  nextArgs: Record<string, string>
  reasons: string[]
  weak?: boolean
}

const concepts = [
  // Page ideas match only through these aliases (`page:<slug>`).
  {
    aliases:
      'page idea|page design|design page|design|ui ux|ux|چیدمان|چیدمان صفحه|طراحی|طراحی صفحه',
    targets: ['page:start-here'],
  },
  {
    aliases:
      'dashboard|overview|overview page|home page|kpi|monitoring|داشبورد|پیشخوان|صفحه اصلی|شاخص|مانیتورینگ',
    targets: ['page:dashboard', 'page:states-and-numbers'],
  },
  {
    aliases: 'report|analytics|statistics|گزارش|آمار|تحلیل',
    targets: ['page:report', 'page:states-and-numbers'],
  },
  {
    aliases: 'list page|saved view|صفحه لیست|نمای ذخیره شده',
    targets: ['page:list', 'offset-list'],
  },
  {
    aliases:
      'detail page|details page|record page|profile page|activity timeline|صفحه جزئیات|جزئیات|پرونده',
    targets: ['page:detail', 'tabs'],
  },
  {
    aliases:
      'work queue|queue|inbox|approval|review page|ticket|صف|صندوق|تیکت|تأیید درخواست|تایید درخواست|کارتابل',
    targets: ['page:work-queue'],
  },
  {
    aliases:
      'board page|kanban page|schedule page|map page|صفحه کانبان|صفحه برنامه|صفحه نقشه',
    targets: ['page:board-schedule-and-map'],
  },
  {
    aliases: 'setting|settings page|preferences|تنظیمات|صفحه تنظیمات',
    targets: ['page:settings', 'tabs', 'form'],
  },
  {
    aliases:
      'phone|phone layout|mobile layout|mobile page|responsive|نسخه موبایل|واکنش گرا',
    targets: ['page:phone'],
  },
  {
    aliases:
      'empty state|loading state|skeleton|number format|حالت خالی|وضعیت خالی',
    targets: ['page:states-and-numbers'],
  },
  {
    aliases: 'permission|access|role|rbac|دسترسی|مجوز|نقش',
    targets: ['guard', 'useCan', 'staticData', 'denied', 'AccessDeniedError'],
  },
  {
    aliases:
      'login|log in|signin|sign in|auth|authentication|logout|sign out|session|ورود|احراز هویت|خروج',
    targets: ['setup', 'guard', 'useCan', 'denied', 'AccessDeniedError'],
  },
  {
    aliases:
      'upload|file upload|image upload|photo|attachment|dropzone|آپلود|بارگذاری|آپلود فایل|آپلود عکس|بارگذاری عکس|پیوست',
    targets: ['field.FileDropzone', 'FileDropzoneField'],
  },
  {
    aliases:
      'language|locale|i18n|internationalization|localization|bilingual|multilingual|rtl|ltr|direction|translation|translate|strings|ui strings|language switch|language switcher|locale provider|use locale|زبان|تغییر زبان|دوزبانه|چندزبانه|ترجمه|محلی‌سازی|راست چین|چپ چین|جهت',
    targets: [
      'RavandProvider',
      'createRavandStrings',
      'useRavandStrings',
      'enRavandStrings',
      'faRavandStrings',
    ],
  },
  {
    aliases: 'theme|dark mode|light mode|تم|حالت تاریک|حالت روشن',
    targets: ['ThemeToggle', 'useTheme', 'RavandProvider'],
  },
  {
    aliases: 'wizard|multi step|multistep|stepper|چند مرحله|چندمرحله|ویزارد',
    targets: ['useAppForm', 'form'],
  },
  {
    aliases:
      'array field|field array|repeatable|line items|dynamic rows|فیلد آرایه|ردیف پویا|اقلام',
    targets: ['form', 'useAppForm'],
  },
  {
    aliases:
      'mock|mock api|msw|fake backend|no backend|پشتیبان ساختگی|داده آزمایشی',
    targets: ['mock-api'],
  },
  {
    aliases: 'toast|notification|اعلان|پیام',
    targets: ['createQueryClient', 'RavandMutationMeta'],
  },
  {
    aliases: 'modal|dialog|confirmation|confirm|دیالوگ|تأیید|تایید',
    targets: [
      'createModal',
      'showModal',
      'FormDialog',
      'showConfirm',
      'ConfirmButton',
    ],
  },
  {
    aliases:
      'breadcrumb|menu|sidebar|tab|bottom nav|bottom navigation|mobile nav|mobile menu|نوار پایین|ناوبری پایین|منوی موبایل|منوی پایین|منو|تب|مسیر راهنما|سایدبار',
    targets: [
      'MainLayout',
      'useBreadcrumbs',
      'useMenu',
      'TabLayout',
      'PageLayout',
      'staticData',
      'tabs',
    ],
  },
  {
    aliases:
      'filter|table|pagination|sort|search|فیلتر|جدول|صفحه‌بندی|مرتب‌سازی|جستجو',
    targets: [
      'tableSearch',
      'useTableSearch',
      'useAppTable',
      'offset-list',
      'cursor-list',
    ],
  },
  {
    aliases: 'form|field|validation|فرم|فیلد|اعتبارسنجی',
    targets: ['useAppForm', 'Form', 'FormActions', 'fields', 'form'],
  },
  {
    aliases:
      'hotkey|shortcut|keyboard|command palette|میانبر|کلید میانبر|پالت دستور',
    targets: [
      'keyboard-shortcuts',
      'CommandPalette',
      'ravandHotkeys',
      'HotkeyKbd',
      'useShortcuts',
    ],
  },
  {
    aliases: 'bulk|delete|row action|حذف|عملیات گروهی',
    targets: [
      'bulk-and-row-actions',
      'selectColumn',
      'DataTableSelectionBar',
      'ConfirmButton',
      'showConfirm',
    ],
  },
  {
    aliases:
      'date picker|date range|jalali|shamsi|انتخاب تاریخ|بازه تاریخ|تاریخ شمسی',
    targets: [
      'field.DatePicker',
      'field.DateRangePicker',
      'dateRange',
      'DateCell',
    ],
  },
  {
    aliases: 'money|currency|price|ارز|واحد پول|تومان|ریال|مبلغ|قیمت',
    targets: ['field.MoneyInput', 'MoneyCell', 'RavandProvider'],
  },
  {
    aliases: 'password|رمز عبور|کلمه عبور',
    targets: ['field.PasswordInput'],
  },
  {
    aliases: 'otp|verification code|کد تایید|کد تأیید|رمز یکبار مصرف',
    targets: ['field.InputOTP'],
  },
  {
    aliases: 'leave guard|unsaved|تغییرات ذخیره نشده',
    targets: ['useLeaveGuard'],
  },
  {
    aliases: 'error|backend error|خطا|خطای سرور',
    targets: [
      'defaultErrors',
      'useErrors',
      'ErrorPage',
      'MainLayoutError',
      'setup',
    ],
  },
]

function normalize(value: string) {
  return value
    .normalize('NFKC')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function tokens(normalized: string) {
  return normalized
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      if (/^(ها|های)$/.test(word)) return ''
      return word
        .replace(/(.{3})(های|ها)$/u, '$1')
        .replace(/^([a-z]{2,})ies$/, '$1y')
        .replace(/^(status)es$/, '$1')
        .replace(/^([a-z]{3,}(?:sh|ch|ss|x|z))es$/, '$1')
        .replace(/^([a-z]{3,}[^sui])s$/, '$1')
    })
    .filter(Boolean)
}

const wordCount = (value: string) => tokens(normalize(value)).length

export function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1]
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(a[i] !== b[j])),
      )
    row = next
  }
  return row[b.length]
}

export function searchRavand(k: RavandKnowledge, query: string, limit = 8) {
  const phrase = normalize(query)
  const words = [...new Set(tokens(phrase))]
  if (!words.length) return []
  const stemmed = words.join(' ')
  const related = new Map<string, string>()
  for (const { aliases, targets } of concepts) {
    // The longest alias is the most specific one: "array field" beats "field".
    const alias = aliases
      .split('|')
      .filter((value) =>
        ` ${stemmed} `.includes(` ${tokens(normalize(value)).join(' ')} `),
      )
      .sort((a, b) => wordCount(b) - wordCount(a))[0]
    if (!alias) continue
    for (const id of targets)
      if (wordCount(alias) > wordCount(related.get(id) ?? ''))
        related.set(id, alias)
  }

  const entries: { entry: SearchEntry; details: string[] }[] = [
    ...k.recipes.map((recipe) => ({
      entry: {
        kind: 'recipe' as const,
        id: recipe.slug,
        title: recipe.title,
        summary: recipe.summary,
        nextTool: 'ravand_get_recipe' as const,
      },
      details: recipe.points,
    })),
    ...k.modules.flatMap((module) =>
      module.exports.map((api) => ({
        entry: {
          kind: 'export' as const,
          id: api.name,
          title: api.name,
          module: module.name,
          summary:
            api.description.split('\n\n')[0] ||
            `${api.kind} from @bonyad/ravand/${module.name}`,
          nextTool: 'ravand_get_api' as const,
        },
        details: [api.description],
      })),
    ),
    ...fieldBindings(k).map((field) => ({
      entry: {
        kind: 'field' as const,
        id: `field.${field.name}`,
        title: `field.${field.name}`,
        module: 'form',
        summary:
          field.description ||
          `Form binding for ${field.uiComponent ?? field.name}`,
        nextTool: 'ravand_get_api' as const,
      },
      details: [
        field.name,
        field.uiImport ?? '',
        field.valueType ?? '',
        ...(field.extraProps ?? []),
      ],
    })),
    ...k.pageIdeas.map((idea) => ({
      entry: {
        kind: 'pageIdea' as const,
        id: `page:${idea.slug}`,
        title: `Page ideas: ${idea.title}`,
        summary: idea.summary,
        nextTool: 'ravand_get_page_ideas' as const,
      },
      details: [],
    })),
    {
      entry: {
        kind: 'staticData',
        id: 'staticData',
        title: 'Route staticData',
        module: 'router',
        summary: k.staticData?.description || STATIC_DATA_SUMMARY,
        nextTool: 'ravand_get_api',
      },
      details: [
        'StaticDataRouteOption',
        STATIC_DATA_SUMMARY,
        k.staticData?.signature ?? '',
      ],
    },
  ]

  const scored = entries.flatMap(({ entry, details }) => {
    const labels = [normalize(entry.id), normalize(entry.title)]
    if (entry.kind === 'field')
      labels.push(normalize(entry.id.slice('field.'.length)))
    const labelWords = labels.flatMap(tokens)
    const detailWords = new Set(
      tokens(normalize([entry.module, entry.summary, ...details].join(' '))),
    )
    const alias =
      related.get(entry.id) ??
      (entry.kind === 'field' ? related.get('fields') : undefined)
    if (entry.kind === 'pageIdea' && !alias) return []
    const reasons: string[] = []
    let score = 0
    let labelHits = 0
    let exact = false
    if (
      labels.includes(phrase) ||
      labels.some((label) => tokens(label).join(' ') === stemmed)
    ) {
      reasons.push('Exact name or title')
      score += 100
      exact = true
    }
    for (const word of words) {
      if (labelWords.includes(word)) {
        reasons.push(`Name or title contains “${word}”`)
        score += 12
        labelHits++
      } else if (detailWords.has(word)) {
        reasons.push(`Details contain “${word}”`)
        score += 3
      }
    }
    if (alias) {
      reasons.push(`Related to “${alias}”`)
      score += 20 * wordCount(alias)
    }
    let weak = false
    if (!exact && !alias && labelHits === 0) {
      const compact = phrase.replaceAll(' ', '')
      const maxDistance = compact.length >= 8 ? 2 : 1
      const fuzzy =
        compact.length >= 4 &&
        [
          ...labels.map((label) => label.replaceAll(' ', '')),
          ...labelWords,
        ].some(
          (label) =>
            Math.abs(label.length - compact.length) <= maxDistance &&
            editDistance(compact, label) <= maxDistance,
        )
      if (!fuzzy) return []
      reasons.length = 0
      reasons.push('Similar spelling')
      score = 1
      weak = true
    } else if (
      related.size > 0 &&
      !alias &&
      !exact &&
      words.length >= 2 &&
      labelHits < words.length
    ) {
      return []
    }
    const nextArgs: Record<string, string> =
      entry.kind === 'recipe'
        ? { slug: entry.id }
        : entry.kind === 'pageIdea'
          ? { page: entry.id.slice('page:'.length) }
          : { name: entry.id }
    return [
      {
        result: {
          ...entry,
          nextArgs,
          reasons,
          ...(weak ? { weak: true } : {}),
        } satisfies SearchMatch,
        score,
      },
    ]
  })

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ result }) => result)
}
