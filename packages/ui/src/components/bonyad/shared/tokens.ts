import { toLatinDigits } from '@/lib/locale'

/** What ends a token: a comma (Latin or Persian), a semicolon (both too), a tab or a new line. */
export const TOKEN_SEPARATOR = /[,،;؛\t\r\n]/

/**
 * A token as it is compared: Arabic «ي», «ى» and «ك» (from an Arabic keyboard or an old database) are
 * the Persian «ی» and «ک», digits of every script are the same, and so are small and capital letters.
 */
export function foldToken(token: string): string {
  return toLatinDigits(token.normalize('NFC'))
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .toLowerCase()
}

/**
 * Splits a typed or pasted text into new `tokens`, the `duplicates` (as they are in the list
 * already), and the `rest` that `max` leaves no room for.
 */
export function takeTokens(
  text: string,
  current: readonly string[],
  max = Infinity,
) {
  const seen = new Map(current.map((token) => [foldToken(token), token]))
  const tokens: string[] = []
  const duplicates = new Set<string>()
  const rest: string[] = []
  for (const part of text.split(TOKEN_SEPARATOR)) {
    const token = part.trim()
    if (!token) continue
    const key = foldToken(token)
    const same = seen.get(key)
    if (same !== undefined) duplicates.add(same)
    else if (current.length + tokens.length >= max) rest.push(token)
    else {
      seen.set(key, token)
      tokens.push(token)
    }
  }
  return { tokens, duplicates: [...duplicates], rest: rest.join(', ') }
}
