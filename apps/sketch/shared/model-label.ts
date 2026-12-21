export function modelLabel(id: string): string {
  const parts = id
    .slice(id.lastIndexOf('/') + 1)
    .replace(/[-_]\d{4}-?\d{2}-?\d{2}$/, '')
    .split(/[-_]/)
    .filter(Boolean)
  const words: string[] = []
  for (let i = 0; i < parts.length; i++) {
    let word = parts[i]
    if (/^\d+$/.test(word)) {
      while (i + 1 < parts.length && /^\d+$/.test(parts[i + 1]))
        word += `.${parts[++i]}`
    } else if (/^[a-z]+$/i.test(word)) {
      word = /[aeiou]/i.test(word)
        ? word[0].toUpperCase() + word.slice(1)
        : word.toUpperCase()
    }
    words.push(word)
  }
  return words.join(' ') || id
}
