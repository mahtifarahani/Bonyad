import {
  fieldBindings,
  STATIC_DATA_SUMMARY,
  type RavandKnowledge,
} from './knowledge.js'

export const SEARCH_KINDS = ['recipe', 'export', 'field', 'staticData'] as const

interface SearchEntry {
  kind: (typeof SEARCH_KINDS)[number]
  id: string
  title: string
  module?: string
  summary: string
  nextTool: 'ravand_get_recipe' | 'ravand_get_api'
}

const concepts = [
  {
    aliases: 'permission|access|دسترسی|مجوز',
    targets: ['guard', 'useCan', 'staticData', 'denied'],
  },
  {
    aliases: 'toast|notification|اعلان|پیام',
    targets: ['createQueryClient', 'RavandMutationMeta'],
  },
  {
    aliases: 'modal|dialog|confirmation|دیالوگ|تأیید|تایید',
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
      'breadcrumb|menu|tab|bottom nav|bottom navigation|mobile nav|mobile menu|نوار پایین|ناوبری پایین|منوی موبایل|منوی پایین|منو|تب|مسیر راهنما',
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
    aliases: 'filter|table|pagination|فیلتر|جدول|صفحه‌بندی',
    targets: [
      'tableSearch',
      'useTableSearch',
      'useAppTable',
      'offset-list',
      'cursor-list',
    ],
  },
  {
    aliases: 'form|field|فرم|فیلد',
    targets: ['useAppForm', 'Form', 'FormActions', 'fields'],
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
    const alias = aliases
      .split('|')
      .find((value) =>
        ` ${stemmed} `.includes(` ${tokens(normalize(value)).join(' ')} `),
      )
    if (alias) for (const id of targets) related.set(id, alias)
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
    const reasons: string[] = []
    let score = 0
    if (
      labels.includes(phrase) ||
      labels.some((label) => tokens(label).join(' ') === stemmed)
    ) {
      reasons.push('Exact name or title')
      score += 100
    }
    for (const word of words) {
      if (labelWords.includes(word)) {
        reasons.push(`Name or title contains “${word}”`)
        score += 12
      } else if (detailWords.has(word)) {
        reasons.push(`Details contain “${word}”`)
        score += 3
      }
    }
    if (alias) {
      reasons.push(`Related to “${alias}”`)
      score += 20
    }
    if (!score) {
      const compact = phrase.replaceAll(' ', '')
      const maxDistance = compact.length >= 8 ? 2 : 1
      if (
        compact.length < 4 ||
        ![
          ...labels.map((label) => label.replaceAll(' ', '')),
          ...labelWords,
        ].some(
          (label) =>
            Math.abs(label.length - compact.length) <= maxDistance &&
            editDistance(compact, label) <= maxDistance,
        )
      )
        return []
      reasons.push('Similar spelling')
      score = 1
    }
    return [{ result: { ...entry, reasons }, score }]
  })

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ result }) => result)
}
