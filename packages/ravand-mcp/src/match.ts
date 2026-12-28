// The word search behind ui_find_component and ravand_find. The same file is in both MCP packages
// (`tooling/knowledge/knowledge.test.mjs` compares them); its words come from
// `tooling/knowledge/words.mjs`, through `knowledge.json`.

/** `same`: one group of words with the same meaning per line, comma-separated. `stop`: empty words. */
export interface SearchWords {
  same: string
  stop: string
}

export interface MatchPhrase {
  text: string
  /** How much an answer to this phrase counts. @default 1 */
  weight?: number
}

export interface MatchDoc {
  id: string
  /** Exact names (`date-picker`, `useTableSearch`): found as written, or as one word. */
  names: string[]
  /** What people call it or need it for: all the words of one, in any order, is an answer. */
  phrases: MatchPhrase[]
  /** Prose: only ranks and suggests, never an answer by itself. */
  text?: string
}

export interface DocMatch {
  id: string
  score: number
  /** The phrases (or the exact name) that answer the query, best first. */
  phrases: string[]
  /** `false`: only some words fit, so it is a suggestion and not an answer. */
  sure: boolean
  /** The canonical words of the best phrase. */
  words: string[]
  /** The query is one of its exact names, or has it as a word. */
  named: boolean
}

/** Alone, these name many parts; they answer only a query that says little else. */
const GENERIC = new Set(
  'choose option input field button menu bar list group card table form page item view line area box label title text message number status code key time side bottom top image open close add change show panel csv pdf video notice navigation action search money user customer event link export type filter row step slide name main admin last event create mode'.split(
    ' ',
  ),
)

/** What follows these says when or for what, not which part. */
const WHEN =
  /(?<= (?:before|after|when|whenever|while|قبل از|پیش از|بعد از|هنگام|موقع|وقتی)) /

/**
 * Whether a query has a part's id in it, as people write it: `date-picker` in "date picker for…".
 * An id of one word («select», «slider») is too often only a word.
 */
const calledBy = (id: string, written: string) => {
  const name = fold(id.replace(/^\w+[:.]/, ''))
  return name.includes(' ') && written.includes(` ${name} `)
}

/** Lower case, one form of each Persian letter, camelCase apart, punctuation and ZWNJ as spaces. */
export function fold(text: string): string {
  return (
    text
      .normalize('NFKC')
      .replace(/([\p{Ll}\d])(\p{Lu})/gu, '$1 $2')
      // "by typing /", "when someone types @"
      .replace(
        /((?:\b(?:typ(?:e|es|ing)|writ(?:e|es|ing)|press(?:es|ing)?)|تایپ|زدن|نوشتن)\s+(?:an?\s+)?["'`«]?)([/@])(?=$|[\s"'`»,.])/giu,
        (_, before: string, sign: string) =>
          `${before}${sign === '/' ? 'slash command' : 'mention'} `,
      )
      // "number with + and -"
      .replace(/\+\s*(?:and|or|و|یا|\/)?\s*[-−]/g, ' plus minus ')
      .toLowerCase()
      .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[يئى]/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ؤ/g, 'و')
      .replace(/[ةۀ]/g, 'ه')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  )
}

/** What an app is about, not which part it needs: these don't count against an answer. */
const SUBJECT = new Set(
  'order product sale customer employee user report invoice'.split(' '),
)

/** English plurals, so that phrases need one form. */
export function singular(word: string): string {
  if (!/^[a-z]{4,}$/.test(word)) return word
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (/(?:ss|x|z|ch|sh|us)es$/.test(word)) return word.slice(0, -2)
  return /[^sui]s$/.test(word) ? word.slice(0, -1) : word
}

const SUFFIXES = [
  // Persian: plurals, «ی» and the possessives
  ...'هایی های هاش ها ات ان یی ای ی م ش'.split(' '),
  // Persian in Latin letters
  ...'haye hay ha ye yi e i'.split(' '),
  // English
  ...'ing ed able er s'.split(' '),
]

/** Optimal string alignment (Damerau-Levenshtein) distance; `max + 1` when it is larger. */
export function distance(a: string, b: string, max = 2): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1
  let before: number[] = []
  let last = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(
        last[j]! + 1,
        row[j - 1]! + 1,
        last[j - 1]! + Number(a[i - 1] !== b[j - 1]),
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, before[j - 2]! + 1)
      row.push(cost)
    }
    if (Math.min(...row) > max) return max + 1
    before = last
    last = row
  }
  return last[b.length]!
}

/** Whether `word` is `known` with a slip of the finger. */
const isTypo = (word: string, known: string) => {
  const max = word.length >= 9 ? 2 : word.length >= 5 ? 1 : 0
  return (
    max > 0 &&
    known.length >= 4 &&
    word[0] === known[0] &&
    distance(word, known, max) <= max
  )
}

interface Phrase {
  text: string
  /** Folded, to prefer the phrase someone wrote as it is. */
  plain: string
  words: string[]
  weight: number
  /** How much of the query's known words it must cover to be an answer by itself. */
  share: number
}

export interface Matcher {
  search: (query: string) => DocMatch[]
  /** The canonical words of a text, without the empty ones. */
  words: (text: string) => string[]
  /** `search` without some canonical words: what else does the query ask for? */
  searchWithout: (query: string, without: string[]) => DocMatch[]
}

export function createMatcher(
  { same, stop }: SearchWords,
  docs: MatchDoc[],
): Matcher {
  const stops = new Set(fold(stop).split(' '))
  const single = new Map<string, string>()
  const joined = new Map<string, string[]>()
  const several = new Map<string, { words: string[]; to: string }[]>()
  for (const line of same.trim().split('\n')) {
    const group = line.split(',').map(fold).filter(Boolean)
    const to = singular(group[0]!)
    for (const entry of group) {
      const words = entry.split(' ').map(singular)
      if (words.length === 1) single.set(words[0]!, to)
      else {
        const list = several.get(words[0]!) ?? []
        list.push({ words, to })
        several.set(words[0]!, list)
        if (!single.has(words.join(''))) joined.set(words.join(''), [to])
      }
    }
  }
  for (const list of several.values())
    list.sort((a, b) => b.words.length - a.words.length)

  const vocabulary = new Set(single.values())

  /** A word as the vocabulary writes it: a synonym, without a suffix, or as it is. */
  const known = (word: string): string[] | undefined => {
    const direct = (w: string) =>
      single.has(w) ? [single.get(w)!] : vocabulary.has(w) ? [w] : joined.get(w)
    const exact = direct(word)
    if (exact) return exact
    for (const suffix of SUFFIXES) {
      if (!word.endsWith(suffix) || word.length - suffix.length < 3) continue
      const base = word.slice(0, -suffix.length)
      const found =
        direct(base) ??
        (/^(?:ing|ed|able|er)$/.test(suffix)
          ? (direct(`${base}e`) ??
            (base.at(-1) === base.at(-2)
              ? direct(base.slice(0, -1))
              : undefined))
          : undefined)
      if (found) return found
    }
    return undefined
  }

  const canonical = (text: string) => {
    const raw = fold(text).split(' ').filter(Boolean).map(singular)
    const words: string[] = []
    const unknown: string[] = []
    let dropped = false
    for (let i = 0; i < raw.length;) {
      const phrase = several
        .get(raw[i]!)
        ?.find((entry) => entry.words.every((word, j) => raw[i + j] === word))
      if (phrase) {
        words.push(phrase.to)
        i += phrase.words.length
        continue
      }
      const word = raw[i++]!
      if (stops.has(word)) {
        dropped ||= word.length > 2
        continue
      }
      const found = known(word)
      if (found) words.push(...found)
      else {
        words.push(word)
        unknown.push(word)
      }
    }
    return { words: [...new Set(words)], unknown, dropped }
  }

  // Phrases add their own words to the vocabulary, so first those, then the suffixes they allow.
  for (const { phrases, names } of docs)
    for (const text of [...names, ...phrases.map((phrase) => phrase.text)])
      for (const word of fold(text).split(' ').map(singular))
        if (word && !stops.has(word) && !known(word)) vocabulary.add(word)

  const index = docs.map((doc) => {
    const phrases: Phrase[] = doc.phrases
      .map(({ text, weight = 1 }) => {
        const { words, dropped } = canonical(text)
        return {
          text,
          plain: fold(text),
          words,
          weight,
          share:
            words.length > 1
              ? 0.3
              : GENERIC.has(words[0]!)
                ? 0.7
                : // «used» or «from» is gone: the word left says less than the phrase.
                  dropped
                  ? 0.5
                  : 0.3,
        }
      })
      .filter((phrase) => phrase.words.length > 0)
    const names = doc.names.map((name) => ({
      name,
      compact: fold(name).replaceAll(' ', ''),
      words: canonical(name).words,
    }))
    for (const { compact, words } of names)
      if (words.length > 1 && !known(compact)) joined.set(compact, words)
    return {
      id: doc.id,
      phrases,
      names,
      all: new Set(phrases.flatMap((phrase) => phrase.words)),
      prose: new Set(canonical(doc.text ?? '').words),
    }
  })

  const frequency = new Map<string, number>()
  for (const { all } of index)
    for (const word of all) frequency.set(word, (frequency.get(word) ?? 0) + 1)
  const worth = (word: string) =>
    Math.log(1 + index.length / (frequency.get(word) ?? index.length))
  const sum = (words: Iterable<string>) => {
    let total = 0
    for (const word of words) total += worth(word)
    return total
  }

  const run = (query: string, without: string[] = []): DocMatch[] => {
    const { words, unknown } = canonical(query)
    // "confirmation before check in, check out": what is asked for, then when.
    const [head = '', ...when] = fold(query).split(WHEN)
    const asksFor = when.length ? new Set(canonical(head).words) : undefined
    const compact = fold(query).replaceAll(' ', '')
    const rawWords = new Set(
      query
        .split(/[^\p{L}\p{N}-]+/u)
        .map((word) => fold(word).replaceAll(' ', '')),
    )
    // A misspelt word counts as the word it is close to, but never makes an answer sure.
    const guesses = new Map<string, string>()
    for (const word of unknown) {
      if (frequency.has(word)) continue
      const close = [...single.keys(), ...frequency.keys(), ...joined.keys()]
        .filter((entry) => isTypo(word, entry))
        .sort((a, b) => distance(word, a) - distance(word, b))[0]
      if (!close) continue
      for (const guess of known(close) ?? [close]) guesses.set(guess, word)
    }
    const asked = new Set(
      [...words, ...guesses.keys()].filter((word) => !without.includes(word)),
    )
    const written = ` ${fold(query)} `
    // `useTableSerch` is a name with a slip, not the word "table".
    const identifier = /^\p{L}+\p{Ll}\p{Lu}\p{L}+$/u.test(query.trim())
    const isName = index.some((doc) =>
      doc.names.some((name) => name.compact === compact),
    )
    const slips = new Set<string>()
    const ordered = ` ${words.join(' ')} `
    // Words no part has (a branch, a shipment) are the app's own too.
    const relevant = sum(
      [...asked].filter((word) => frequency.has(word) && !SUBJECT.has(word)),
    )

    const found = index.flatMap((doc): DocMatch[] => {
      let score = 0
      let sure = false
      let best: Phrase | undefined
      const hits: { text: string; value: number }[] = []
      const explained = new Set([...asked].filter((word) => doc.all.has(word)))

      const exact = without.length
        ? undefined
        : doc.names.find(
            (name) => name.compact.length > 1 && name.compact === compact,
          )
      const named =
        exact ||
        doc.names.find(
          (name) =>
            name.compact.length > 3 &&
            !without.some((word) => name.words.includes(word)) &&
            rawWords.has(name.compact) &&
            // «card» in "cards of a kanban" is a word; `useTableSearch` is a name.
            (name.words.length > 1 || !GENERIC.has(name.words[0]!)),
        )
      // As written, it is the name itself; in another spelling, the phrases decide.
      const asWritten = exact?.name === query.trim()
      if (asWritten) score += 100

      for (const phrase of doc.phrases) {
        if (!phrase.words.every((word) => asked.has(word))) continue
        const total = sum(phrase.words)
        const value =
          phrase.weight *
          total *
          (ordered.includes(` ${phrase.words.join(' ')} `) ? 1.1 : 1) *
          (written.includes(` ${phrase.plain} `) ? 1.1 : 1) *
          (asksFor && phrase.words.every((word) => asksFor.has(word)) ? 1.6 : 1)
        hits.push({ text: phrase.text, value })
        const share = total / (relevant || 1)
        if (
          share >= phrase.share &&
          !phrase.words.some((word) => guesses.has(word))
        )
          sure = true
        if (!best || value > score) best = phrase
        if (!asWritten) score = Math.max(score, value)
      }
      // "date picker ISO date": the words around a part's own name only say how it is used.
      if (!asWritten && calledBy(doc.id, written)) score *= 1.5
      if (named) {
        sure = true
        if (!asWritten) score += 1
        hits.push({ text: named.name, value: Infinity })
      }
      // One word, misspelt: `useTableSerch`.
      const misspelt =
        rawWords.size > 1 || isName || (hits.length && !identifier)
          ? undefined
          : doc.names.find(
              (name) => name.words.length > 1 && isTypo(compact, name.compact),
            )
      if (misspelt) {
        score = 50 - distance(compact, misspelt.compact)
        sure = false
        slips.add(doc.id)
        hits.unshift({ text: misspelt.name, value: Infinity })
      } else if (!hits.length) {
        if (!explained.size) {
          const prose = [...asked].filter((word) => doc.prose.has(word))
          if (!prose.length) return []
          score = 0.1 * sum(prose)
        } else {
          // The best partly answered phrase: "pinned column" for «pin a filter».
          for (const phrase of doc.phrases) {
            const total = sum(phrase.words)
            const part = sum(phrase.words.filter((word) => asked.has(word)))
            const value = (phrase.weight * part * part) / total
            if (value > score) {
              score = value
              best = phrase
            }
          }
        }
      } else {
        const rest = new Set(explained)
        for (const word of best?.words ?? []) rest.delete(word)
        score += 0.35 * sum(rest)
        score +=
          0.05 *
          sum(
            [...asked].filter(
              (word) => doc.prose.has(word) && !doc.all.has(word),
            ),
          )
      }
      return [
        {
          id: doc.id,
          score,
          sure,
          named: Boolean(named),
          phrases: [
            ...new Set(
              hits.toSorted((a, b) => b.value - a.value).map((hit) => hit.text),
            ),
          ],
          words: best?.words ?? [],
        },
      ]
    })
    return found
      .filter((match) => !slips.size || slips.has(match.id))
      .sort((a, b) => Number(b.sure) - Number(a.sure) || b.score - a.score)
  }

  return {
    search: (query) => run(query),
    searchWithout: run,
    words: (text) => canonical(text).words,
  }
}
