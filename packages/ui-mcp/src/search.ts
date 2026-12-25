// Finds components and helper pages for a described need, in English or Persian.
import { CONCEPTS, type Concept } from './concepts.js'
import type { UiComponent, UiKnowledge } from './knowledge.js'

/** Lower case, Arabic ي/ك → Persian ی/ک, ZWNJ and punctuation → spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[‌‏‎]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const STOP = new Set(
  'a an the and or of for to in on with by is are be it this that component components use using want need show shows some any my our from as at into like which can should i we you user users page یک و به با از در برای که را این آن یا می ها های'.split(
    ' ',
  ),
)

/** Lightweight English & Persian plural/suffix stemmer. */
export function stem(token: string): string {
  // Persian plurals without ZWNJ (e.g. دکمه‌ها already splits on ZWNJ, دکمهها → دکمه)
  if (token.length > 4 && token.endsWith('های')) return token.slice(0, -3)
  if (token.length > 3 && token.endsWith('ها')) return token.slice(0, -2)
  // English plurals
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`
  if (token.length > 4 && /(?:s|x|z|ch|sh)es$/.test(token))
    return token.slice(0, -2)
  if (
    token.length > 3 &&
    token.endsWith('s') &&
    !token.endsWith('ss') &&
    !token.endsWith('us') &&
    !token.endsWith('is')
  ) {
    return token.slice(0, -1)
  }
  return token
}

export const tokens = (text: string) =>
  normalize(text)
    .split(' ')
    .filter((token) => token && !STOP.has(token))

/** Optimal string alignment (Damerau-Levenshtein) distance with early exit. */
export function levenshtein(a: string, b: string, maxDist = 2): number {
  if (a === b) return 0
  const alen = a.length
  const blen = b.length
  if (Math.abs(alen - blen) > maxDist) return maxDist + 1
  if (alen === 0) return blen
  if (blen === 0) return alen

  let prev2 = new Array<number>(blen + 1)
  let prev = new Array<number>(blen + 1)
  let curr = new Array<number>(blen + 1)
  for (let j = 0; j <= blen; j++) prev[j] = j

  for (let i = 1; i <= alen; i++) {
    curr[0] = i
    let rowMin = i
    for (let j = 1; j <= blen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let val = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, prev2[j - 2]! + 1)
      }
      curr[j] = val
      if (val < rowMin) rowMin = val
    }
    if (rowMin > maxDist) return maxDist + 1
    const tmp = prev2
    prev2 = prev
    prev = curr
    curr = tmp
  }
  return prev[blen]!
}

/** Words that name many things: alone they are no evidence for one component. */
const GENERIC_NAME_WORDS = new Set(
  'input group menu button picker area bar'.split(' '),
)
const GENERIC_SYNONYMS = new Set('bar line area box picker'.split(' '))

const stemPhrase = (text: string) =>
  normalize(text).split(' ').map(stem).join(' ')

/** The concept whose longest alias is in the need: "date time picker" beats "time picker". */
function findConcept(need: string): { concept: Concept; alias: string } | null {
  const text = ` ${stemPhrase(need)} `
  let best: { concept: Concept; alias: string } | null = null
  for (const concept of CONCEPTS)
    for (const alias of concept.aliases.split('|'))
      if (
        text.includes(` ${stemPhrase(alias)} `) &&
        alias.length > (best?.alias.length ?? 0)
      )
        best = { concept, alias }
  return best
}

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
  /** Only the spelling is similar: a guess at a typo, not an answer. */
  weak?: boolean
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
  title: string
  synonyms: string[]
  exports: string[]
  extraTokens?: string[]
  component?: UiComponent
}

function scoreEntry(
  entry: SearchableEntry,
  normalizedQuery: string,
  queryTokens: string[],
  stemmedQueryTokens: Set<string>,
  compactQuery: string,
): { score: number; reasons: string[]; strong: boolean; named: boolean } {
  const text = ` ${normalizedQuery} `
  const stemmedText = ` ${queryTokens.map(stem).join(' ')} `
  const words = new Set(queryTokens)
  let score = 0
  const reasons: string[] = []
  // Words of a description alone don't answer a need; they only rank the entries that do.
  let strong = false
  let named = false
  const hit = (weight: number, reason: string, isStrong = true) => {
    score += weight
    strong ||= isStrong
    if (!reasons.includes(reason)) reasons.push(reason)
  }

  const nameWords = entry.target.name.split('-')
  const stemmedNameWords = nameWords.map(stem)
  const compactName = nameWords.join('')
  const stemmedCompactName = stem(compactName)

  if (
    text.includes(` ${nameWords.join(' ')} `) ||
    stemmedText.includes(` ${stemmedNameWords.join(' ')} `) ||
    words.has(compactName) ||
    stemmedQueryTokens.has(compactName) ||
    stemmedQueryTokens.has(stemmedCompactName) ||
    (nameWords.length > 1 &&
      compactQuery.length >= compactName.length &&
      compactQuery === compactName)
  ) {
    hit(8, `name "${entry.target.name}"`)
    named = true
  } else {
    // Part of the name: `date` fits date-picker (1 of 2 words) better than date-range-picker (1 of 3).
    const matched = nameWords.filter(
      (word, index) =>
        words.has(word) || stemmedQueryTokens.has(stemmedNameWords[index]!),
    )
    if (matched.length)
      hit(
        (6 * matched.length) / nameWords.length,
        `name "${entry.target.name}"`,
        queryTokens.length === 1 ||
          matched.some((word) => !GENERIC_NAME_WORDS.has(word)),
      )
  }

  for (const synonym of entry.synonyms) {
    const phrase = normalize(synonym)
    if (!phrase) continue
    const phraseWords = phrase.split(' ')
    const stemmedPhrase = phraseWords.map(stem).join(' ')
    const compactPhrase = phraseWords.join('')
    if (phraseWords.length > 1) {
      if (
        text.includes(` ${phrase} `) ||
        stemmedText.includes(` ${stemmedPhrase} `) ||
        words.has(compactPhrase) ||
        stemmedQueryTokens.has(compactPhrase)
      ) {
        hit(7, `also called "${synonym}"`)
      }
    } else if (words.has(phrase) || stemmedQueryTokens.has(stemmedPhrase)) {
      hit(
        5,
        `also called "${synonym}"`,
        queryTokens.length === 1 || !GENERIC_SYNONYMS.has(phrase),
      )
    }
  }

  for (const word of tokens(entry.title)) {
    const s = stem(word)
    if (
      (words.has(word) || stemmedQueryTokens.has(s)) &&
      !nameWords.includes(word) &&
      !stemmedNameWords.includes(s)
    ) {
      hit(2, `title "${entry.title}"`)
    }
  }

  const described = new Set(tokens(entry.target.description).map(stem))
  if (entry.extraTokens) {
    for (const extra of entry.extraTokens) described.add(stem(extra))
  }
  for (const word of queryTokens) {
    if (described.has(stem(word)))
      hit(1, `description mentions "${word}"`, false)
  }

  for (const exported of entry.exports) {
    const lower = exported.toLowerCase()
    const split = normalize(exported.replace(/([a-z0-9])([A-Z])/g, '$1 $2'))
    if (
      words.has(lower) ||
      stemmedQueryTokens.has(stem(lower)) ||
      (split.includes(' ') && text.includes(` ${split} `))
    ) {
      hit(5, `exports ${exported}`)
    }
  }

  return { score, reasons, strong, named }
}

/** The whole need is one misspelt name: "datepickr", "combobx". */
function isSimilarSpelling(entry: SearchableEntry, compactQuery: string) {
  if (compactQuery.length < 4) return false
  const max = compactQuery.length >= 8 ? 2 : 1
  return [entry.target.name, ...entry.exports, ...entry.synonyms].some(
    (label) => {
      const compact = normalize(label).replaceAll(' ', '')
      return (
        compact.length >= 4 && levenshtein(compactQuery, compact, max) <= max
      )
    },
  )
}

const KIND_RANK: Record<SearchTarget['kind'], number> = {
  addition: 0,
  shadcn: 1,
  helper: 2,
}

function componentToEntry(component: UiComponent): SearchableEntry {
  return {
    target: {
      name: component.name,
      kind: component.kind,
      importPath: component.importPath,
      description: component.description,
    },
    title: component.title,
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
  const persianExtraTokens = persian.flatMap((fn) => tokens(fn.description))
  const localeExports = locale.map((fn) => fn.name)
  const localeExtraTokens = locale.flatMap((fn) => tokens(fn.description))
  return [
    {
      target: {
        name: 'lib-locale',
        kind: 'helper',
        importPath: '@bonyad/ui/lib/locale',
        description:
          'Formatting and direction helpers for any BCP 47 locale (createFormatters, localeDirection, resolveLocale, moneyUnit, toLatinDigits, ISO dates)',
      },
      title: 'Locale helpers',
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
      extraTokens: localeExtraTokens,
    },
    {
      target: {
        name: 'persian',
        kind: 'helper',
        importPath: '@bonyad/ui/lib/persian',
        description:
          'Persian-only helpers: fa-IR digits, numbers, money, Jalali dates and numbers in words',
      },
      title: 'Persian helpers',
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
        'jalali date',
        'iso date',
        'shamsi',
        'ارقام فارسی',
        'عدد فارسی',
        'تبدیل ارقام',
        'فرمت تاریخ',
        'فرمت مبلغ',
        'فرمت عدد',
        'تاریخ شمسی',
        'فارسی',
      ],
      exports: persianExports,
      extraTokens: persianExtraTokens,
    },
    {
      target: {
        name: 'theme',
        kind: 'helper',
        importPath: '@bonyad/ui/styles.css',
        description:
          'Theme CSS tokens, dark mode, primary and secondary brand colors, and re-branding',
      },
      title: 'Theme tokens',
      synonyms: [
        'theme',
        'theming',
        'dark mode',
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

type EntryMatch = TargetMatch & { component?: UiComponent }

function searchEntries(
  entries: SearchableEntry[],
  need: string,
  limit: number,
): EntryMatch[] {
  const found = findConcept(need)
  const missing = Boolean(found?.concept.missing)
  // Without the words of the missing component, a need can still name others: "kanban in a dialog".
  const query = missing
    ? ` ${stemPhrase(need)} `.replace(` ${stemPhrase(found!.alias)} `, ' ')
    : need
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return []

  const queryTokens = tokens(query)
  const stemmedQueryTokens = new Set(queryTokens.map(stem))
  const compactQuery = queryTokens.join('')

  const matches: EntryMatch[] = []
  for (const entry of entries) {
    const { target, component } = entry
    const { score, reasons, strong, named } = scoreEntry(
      entry,
      normalizedQuery,
      queryTokens,
      stemmedQueryTokens,
      compactQuery,
    )
    if (missing) {
      if (named) matches.push({ target, component, score, reasons })
      continue
    }
    const place = found?.concept.targets.indexOf(target.name) ?? -1
    if (found && place >= 0) {
      matches.push({
        target,
        component,
        // Above any word score, in the concept's own order.
        score: 100 - place,
        reasons: [`related to "${found.alias}"`, ...reasons],
      })
    } else if (strong) {
      matches.push({ target, component, score, reasons })
    }
  }
  if (!matches.length && !missing)
    for (const entry of entries)
      if (isSimilarSpelling(entry, compactQuery))
        matches.push({
          target: entry.target,
          component: entry.component,
          score: 1,
          reasons: ['similar spelling'],
          weak: true,
        })

  return matches
    .sort(
      (a, b) =>
        b.score - a.score ||
        KIND_RANK[a.target.kind] - KIND_RANK[b.target.kind],
    )
    .slice(0, limit)
}

export function findComponents(
  components: UiComponent[],
  need: string,
  limit = 5,
): Match[] {
  return searchEntries(components.map(componentToEntry), need, limit).map(
    ({ component, score, reasons, weak }) => ({
      component: component!,
      score,
      reasons,
      ...(weak ? { weak } : {}),
    }),
  )
}

export function findTargets(
  k: Pick<UiKnowledge, 'components' | 'persian' | 'locale'>,
  need: string,
  limit = 5,
): TargetMatch[] {
  const entries = [
    ...k.components.map(componentToEntry),
    ...helperEntries(k.persian, k.locale),
  ]
  return searchEntries(entries, need, limit).map(
    ({ target, score, reasons, weak }) => ({
      target,
      score,
      reasons,
      ...(weak ? { weak } : {}),
    }),
  )
}

/** Says that @bonyad/ui has no component for a need, and what to build it from. */
export function findMissing(
  k: Pick<UiKnowledge, 'components'>,
  need: string,
): MissingComponent | undefined {
  const concept = findConcept(need)?.concept
  if (!concept?.missing) return undefined
  return {
    name: concept.missing,
    buildingBlocks: concept.targets.flatMap((name) => {
      const component = k.components.find((c) => c.name === name)
      return component ? [componentToEntry(component).target] : []
    }),
    ...(concept.note ? { note: concept.note } : {}),
  }
}
