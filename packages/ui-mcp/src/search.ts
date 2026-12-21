// Finds components for a described need, in English or Persian.
import type { UiComponent } from './knowledge.js'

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
  'a an the and or of for to in on with by is are be it this that component components use using want need show shows some any my our from as at into like which can should i we you user users یک و به با از در برای که را این آن یا می'.split(
    ' ',
  ),
)

export const tokens = (text: string) =>
  normalize(text)
    .split(' ')
    .filter((token) => token && !STOP.has(token))

export interface Match {
  component: UiComponent
  score: number
  reasons: string[]
}

export function findComponents(
  components: UiComponent[],
  need: string,
  limit = 5,
): Match[] {
  const text = ` ${normalize(need)} `
  const words = new Set(tokens(need))
  const matches: Match[] = []
  for (const component of components) {
    let score = 0
    const reasons: string[] = []
    const hit = (weight: number, reason: string) => {
      score += weight
      if (!reasons.includes(reason)) reasons.push(reason)
    }
    const nameWords = component.name.split('-')
    if (text.includes(` ${nameWords.join(' ')} `))
      hit(8, `name "${component.name}"`)
    else {
      // Part of the name: `date` fits date-picker (1 of 2 words) better than date-range-picker (1 of 3).
      const matched = nameWords.filter((word) => words.has(word)).length
      if (matched)
        hit((6 * matched) / nameWords.length, `name "${component.name}"`)
    }
    for (const synonym of component.synonyms) {
      const phrase = normalize(synonym)
      if (
        phrase.includes(' ') ? text.includes(` ${phrase} `) : words.has(phrase)
      )
        hit(phrase.includes(' ') ? 7 : 5, `also called "${synonym}"`)
    }
    for (const word of tokens(component.title))
      if (words.has(word) && !nameWords.includes(word))
        hit(2, `title "${component.title}"`)
    const described = new Set(tokens(component.description))
    for (const word of words)
      if (described.has(word)) hit(1, `description mentions "${word}"`)
    for (const exported of component.exports)
      if (words.has(exported.toLowerCase())) hit(4, `exports ${exported}`)
    if (score > 0) matches.push({ component, score, reasons })
  }
  // Persian additions win ties: they are the specific answer for Persian needs.
  return matches
    .sort(
      (a, b) => b.score - a.score || (a.component.kind === 'addition' ? -1 : 1),
    )
    .slice(0, limit)
}
