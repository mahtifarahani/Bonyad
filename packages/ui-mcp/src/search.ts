// Finds components and helper pages for a described need, in English or Persian.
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
  'a an the and or of for to in on with by is are be it this that component components use using want need show shows some any my our from as at into like which can should i we you user users یک و به با از در برای که را این آن یا می ها های'.split(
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

function fuzzyDistance(queryToken: string, candidate: string): number {
  if (queryToken.length < 4 || candidate.length < 4) return Infinity
  const dist = levenshtein(queryToken, candidate, 2)
  if (dist > 2) return Infinity
  // Avoid noisy distance-2 matches on 4-char tokens unless they share an initial.
  if (
    dist === 2 &&
    Math.min(queryToken.length, candidate.length) === 4 &&
    queryToken[0] !== candidate[0]
  ) {
    return Infinity
  }
  return dist
}

export interface Match {
  component: UiComponent
  score: number
  reasons: string[]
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
): { score: number; reasons: string[] } {
  const text = ` ${normalizedQuery} `
  const stemmedText = ` ${queryTokens.map(stem).join(' ')} `
  const words = new Set(queryTokens)
  let score = 0
  const reasons: string[] = []
  const hit = (weight: number, reason: string) => {
    score += weight
    if (!reasons.includes(reason)) reasons.push(reason)
  }

  const nameWords = entry.target.name.split('-')
  const stemmedNameWords = nameWords.map(stem)
  const compactName = nameWords.join('')
  const stemmedCompactName = stem(compactName)
  let exactNameHit = false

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
    exactNameHit = true
  } else {
    // Part of the name: `date` fits date-picker (1 of 2 words) better than date-range-picker (1 of 3).
    const matched = nameWords.filter(
      (word, index) =>
        words.has(word) || stemmedQueryTokens.has(stemmedNameWords[index]!),
    ).length
    if (matched) {
      hit((6 * matched) / nameWords.length, `name "${entry.target.name}"`)
      exactNameHit = matched === nameWords.length
    }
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
      hit(5, `also called "${synonym}"`)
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
    if (described.has(stem(word))) hit(1, `description mentions "${word}"`)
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

  // Fuzzy Levenshtein fallback (distance <= 2 for tokens >= 4 chars)
  if (!exactNameHit) {
    let bestFuzzy = Infinity
    let fuzzyTarget = ''
    const checkCandidate = (
      candidate: string,
      label: string,
      weight1: number,
      weight2: number,
    ) => {
      for (const token of queryTokens) {
        if (token.length < 4) continue
        const sToken = stem(token)
        if (token === candidate || sToken === candidate) continue
        const dist = Math.min(
          fuzzyDistance(token, candidate),
          fuzzyDistance(sToken, candidate),
        )
        if (dist <= 2 && dist < bestFuzzy) {
          bestFuzzy = dist
          fuzzyTarget = label
          // Store best weight via closure below
          bestWeight = dist === 1 ? weight1 : weight2
        }
      }
    }
    let bestWeight = 0
    checkCandidate(compactName, `name "${entry.target.name}"`, 3.5, 1.5)
    for (const word of nameWords) {
      if (word.length >= 4) {
        checkCandidate(
          word,
          `name "${entry.target.name}"`,
          (3 * 1) / nameWords.length,
          (1.2 * 1) / nameWords.length,
        )
      }
    }
    for (const exported of entry.exports) {
      const lower = exported.toLowerCase()
      if (lower.length >= 4) {
        checkCandidate(lower, `exports ${exported}`, 3, 1.2)
      }
    }
    for (const synonym of entry.synonyms) {
      const phrase = normalize(synonym)
      const compact = phrase.replace(/ /g, '')
      if (compact.length >= 4) {
        checkCandidate(compact, `also called "${synonym}"`, 2.5, 1)
      }
    }
    if (bestFuzzy <= 2 && bestWeight > 0) {
      hit(bestWeight, `fuzzy match on ${fuzzyTarget}`)
    }
  }

  return { score, reasons }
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
): SearchableEntry[] {
  const persianExports = persian.map((fn) => fn.name)
  const persianExtraTokens = persian.flatMap((fn) => tokens(fn.description))
  return [
    {
      target: {
        name: 'persian',
        kind: 'helper',
        importPath: '@bonyad/ui/lib/persian',
        description:
          'Persian digits, numbers, money and Jalali date formatting helpers',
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

function searchEntries(
  entries: SearchableEntry[],
  need: string,
  limit: number,
): (TargetMatch & { component?: UiComponent })[] {
  const normalizedQuery = normalize(need)
  if (!normalizedQuery) return []
  const queryTokens = tokens(need)
  const stemmedQueryTokens = new Set(queryTokens.map(stem))
  const compactQuery = queryTokens.join('')

  const matches: (TargetMatch & { component?: UiComponent })[] = []
  for (const entry of entries) {
    const { score, reasons } = scoreEntry(
      entry,
      normalizedQuery,
      queryTokens,
      stemmedQueryTokens,
      compactQuery,
    )
    if (score > 0) {
      matches.push({
        target: entry.target,
        score,
        reasons,
        component: entry.component,
      })
    }
  }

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
    (m) => ({
      component: m.component!,
      score: m.score,
      reasons: m.reasons,
    }),
  )
}

export function findTargets(
  k: Pick<UiKnowledge, 'components' | 'persian'>,
  need: string,
  limit = 5,
): TargetMatch[] {
  const entries = [
    ...k.components.map(componentToEntry),
    ...helperEntries(k.persian),
  ]
  return searchEntries(entries, need, limit).map(
    ({ target, score, reasons }) => ({ target, score, reasons }),
  )
}
