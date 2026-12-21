export function normalizeFa(s: string): string {
  return s
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - (digit >= '۰' ? 0x6f0 : 0x660)),
    )
    .replace(/[\s‌]+/g, ' ')
    .trim()
}

export function matchesQuery(haystack: string, query: string): boolean {
  const normalized = normalizeFa(haystack)
  return normalizeFa(query)
    .split(' ')
    .every((token) => normalized.includes(token))
}
