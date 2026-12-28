// Finds components and helper pages for a described need, in English, Persian or Finglish.
import { CONCEPTS } from './concepts.js'
import { knowledge, type UiComponent, type UiKnowledge } from './knowledge.js'
import { createMatcher, type DocMatch, type Matcher } from './match.js'

export interface Match {
  component: UiComponent
  score: number
  reasons: string[]
  weak?: boolean
}

export interface SearchTarget {
  name: string
  kind: 'shadcn' | 'addition' | 'helper'
  importPath: string
  description: string
}

export interface TargetMatch {
  target: SearchTarget
  score: number
  reasons: string[]
  /** Only some words or the spelling fit: the closest candidates, not an answer. */
  weak?: boolean
  /** How to use it for this need, when the component alone does not say. */
  note?: string
}

/** A need @bonyad/ui has no component for. */
export interface MissingComponent {
  name: string
  /** The nearest components to build it from; may be empty. */
  buildingBlocks: SearchTarget[]
  note?: string
}

interface SearchableEntry {
  target: SearchTarget
  synonyms: string[]
  exports: string[]
  text?: string
  component?: UiComponent
}

function componentToEntry(component: UiComponent): SearchableEntry {
  return {
    target: {
      name: component.name,
      kind: component.kind,
      importPath: component.importPath,
      description: component.description,
    },
    synonyms: component.synonyms,
    exports: component.exports,
    component,
  }
}

function helperEntries(
  persian: UiKnowledge['persian'] = [],
  locale: UiKnowledge['locale'] = [],
): SearchableEntry[] {
  const persianExports = persian.map((fn) => fn.name)
  const localeExports = locale.map((fn) => fn.name)
  return [
    {
      target: {
        name: 'lib-locale',
        kind: 'helper',
        importPath: '@bonyad/ui/lib/locale',
        description:
          'Formatting and direction helpers for any BCP 47 locale (createFormatters, localeDirection, resolveLocale, moneyUnit, toLatinDigits, ISO dates)',
      },
      synonyms: [
        'locale helpers',
        'lib locale',
        'create formatters',
        'locale direction',
        'resolve locale',
        'money unit',
        'formatters',
        'intl',
        'currency',
        'iso date',
        'to latin digits',
        'ارز',
        'واحد پول',
        'جهت زبان',
      ],
      exports: localeExports,
      text: locale.map((fn) => fn.description).join(' '),
    },
    {
      target: {
        name: 'persian',
        kind: 'helper',
        importPath: '@bonyad/ui/lib/persian',
        description:
          'Persian-only helpers: fa-IR digits, numbers, money, Jalali dates and numbers in words',
      },
      synonyms: [
        'persian helpers',
        'farsi',
        'digits',
        'persian digits',
        'latin digits',
        'english digits',
        'format money',
        'format date',
        'format number',
        'format relative',
        'number to words',
        'amount in words',
        'مبلغ به حروف',
        'عدد به حروف',
        'convert to jalali',
        'parse jalali date',

        'ارقام فارسی',
        'عدد فارسی',
        'تبدیل ارقام',
        'فرمت تاریخ',
        'فرمت مبلغ',
        'فرمت عدد',

        'فارسی',
        'persian text',
      ],
      exports: persianExports,
      text: persian.map((fn) => fn.description).join(' '),
    },
    {
      target: {
        name: 'theme',
        kind: 'helper',
        importPath: '@bonyad/ui/styles.css',
        description:
          'Theme CSS tokens, dark mode, primary and secondary brand colors, and re-branding',
      },
      synonyms: [
        'theme',
        'theming',
        'dark mode',
        'dark mode switch',
        'light mode',
        'rebrand',
        're-brand',
        'brand color',
        'brand colors',
        'css tokens',
        'css variables',
        'design tokens',
        'tokens',
        'colors',
        'colours',
        'palette',
        'primary',
        'secondary',
        'تم',
        'رنگ',
        'رنگ ها',
        'حالت شب',
        'تاریک',
      ],
      exports: [],
    },
  ]
}

type Knowledge = Pick<UiKnowledge, 'components'> &
  Partial<Pick<UiKnowledge, 'persian' | 'locale' | 'words'>>

interface SearchIndex {
  matcher: Matcher
  entries: Map<string, SearchableEntry>
}

const MISSING = 'missing:'
const indexes = new WeakMap<object, SearchIndex>()

/** One index per component list: components, helper pages and the needs without a component. */
function searchIndex(k: Knowledge): SearchIndex {
  // With helper pages or without them is not the same index.
  const key = k.persian ?? k.components
  const cached = indexes.get(key)
  if (cached) return cached
  const entries = new Map(
    [
      ...k.components.map(componentToEntry),
      ...(k.persian ? helperEntries(k.persian, k.locale) : []),
    ].map((entry) => [entry.target.name, entry]),
  )
  const docs = [...entries.values()].map((entry) => ({
    id: entry.target.name,
    names: [entry.target.name, ...entry.exports],
    phrases: [
      { text: entry.target.name.replaceAll('-', ' '), weight: 1.1 },
      ...entry.synonyms.map((text) => ({ text })),
      // `AvatarGroup` answers "avatar group", behind what is written for a need.
      ...entry.exports.map((text) => ({ text, weight: 0.7 })),
      // Their first target is the answer; the others stay below it.
      ...CONCEPTS.filter((concept) => !concept.missing).flatMap((concept) => {
        const place = concept.targets.indexOf(entry.target.name)
        return place < 0
          ? []
          : concept.aliases
              .split('|')
              .map((text) => ({ text, weight: 1.15 - 0.15 * place }))
      }),
    ],
    text: `${entry.target.description} ${entry.text ?? ''}`,
  }))
  const missing = CONCEPTS.filter((concept) => concept.missing).map(
    (concept) => ({
      id: `${MISSING}${concept.missing}`,
      names: [],
      phrases: `${concept.missing}|${concept.aliases}`
        .split('|')
        .map((text) => ({ text, weight: 1.15 })),
    }),
  )
  const index = {
    matcher: createMatcher(k.words ?? knowledge().words, [...docs, ...missing]),
    entries,
  }
  indexes.set(key, index)
  return index
}

const isMissing = (match: DocMatch) => match.id.startsWith(MISSING)

/** The best answer to a need, when it is that there is no such component. */
function missingMatch({ matcher }: SearchIndex, need: string) {
  const [best] = matcher.search(need)
  return best?.sure && isMissing(best) ? best : undefined
}

/** What to say with the first answer of a concept, when that concept is what the need asks for. */
function noteFor({ matcher }: SearchIndex, match: DocMatch) {
  const asked = match.words.join(' ')
  return CONCEPTS.find(
    (concept) =>
      concept.note &&
      !concept.missing &&
      concept.targets[0] === match.id &&
      concept.aliases
        .split('|')
        .some((alias) => matcher.words(alias).join(' ') === asked),
  )?.note
}

function searchEntries(index: SearchIndex, need: string, limit: number) {
  const { matcher, entries } = index
  const missing = missingMatch(index, need)
  let found = missing
    ? // Without the words of the missing part, a need can still name others: "kanban in a dialog".
      matcher
        .searchWithout(need, missing.words)
        .filter((match) => match.named && match.sure)
    : matcher.search(need)
  found = found.filter((match) => !isMissing(match))
  const sure = found.filter((match) => match.sure)
  const kept = sure.length ? sure : found.slice(0, 3)
  const enough = (kept[0]?.score ?? 0) * (sure.length ? 0.45 : 0.6)
  return kept
    .filter((match) => match.score >= enough)
    .slice(0, limit)
    .map((match, place) => {
      const note = place === 0 ? noteFor(index, match) : undefined
      return {
        entry: entries.get(match.id)!,
        score: Math.round(match.score * 10) / 10,
        reasons: match.phrases.length
          ? match.phrases.slice(0, 3).map((phrase) => `fits "${phrase}"`)
          : ['only some words fit'],
        ...(match.sure ? {} : { weak: true }),
        ...(note ? { note } : {}),
      }
    })
}

export function findComponents(
  components: UiComponent[],
  need: string,
  limit = 5,
): Match[] {
  return searchEntries(searchIndex({ components }), need, limit).map(
    ({ entry, ...match }) => ({ component: entry.component!, ...match }),
  )
}

/** Components and helper pages for a need, best first; `weak` ones are only the closest. */
export function findTargets(
  k: Knowledge,
  need: string,
  limit = 5,
): TargetMatch[] {
  return searchEntries(searchIndex(k), need, limit).map(
    ({ entry, ...match }) => ({ target: entry.target, ...match }),
  )
}

/** Says that @bonyad/ui has no component for a need, and what to build it from. */
export function findMissing(
  k: Knowledge,
  need: string,
): MissingComponent | undefined {
  const index = searchIndex(k)
  const match = missingMatch(index, need)
  const concept =
    match && CONCEPTS.find((entry) => `${MISSING}${entry.missing}` === match.id)
  if (!concept?.missing) return undefined
  return {
    name: concept.missing,
    buildingBlocks: concept.targets.flatMap((name) => {
      const entry = index.entries.get(name)
      return entry ? [entry.target] : []
    }),
    ...(concept.note ? { note: concept.note } : {}),
  }
}
