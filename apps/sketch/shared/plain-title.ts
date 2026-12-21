export function plainTitle(raw: string): string {
  let title = raw.replace(/\r\n/g, '\n')
  let previous: string
  do {
    previous = title
    let fenced = false
    title =
      title
        .split('\n')
        .map((line) => {
          if (line.startsWith('```')) {
            fenced = !fenced
            return ''
          }
          if (fenced) return ''
          line = line
            .trim()
            .replace(/^#{1,6}\s+/, '')
            .replace(/^(?:>\s?)+/, '')
            .replace(/^(?:[-*+]\s+|\d+[.)]\s+)/, '')
            .replace(/^\[[ xX]\]\s+/, '')
          if (/^[\s|:\-*_=]+$/.test(line)) return ''
          return line
            .replace(/\|/g, ' ')
            .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
            .replace(/<(https?:[^>]+)>/g, '$1')
            .replace(/`([^`]*)`/g, '$1')
            .replace(/(\*\*|__)(.+?)\1/g, '$2')
            .replace(/~~(.+?)~~/g, '$1')
            .replace(/(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/g, '$1')
            .replace(/(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])/g, '$1')
            .replace(/<\/?[a-zA-Z][^>]*>/g, '')
            .replace(/(^|\s)#{1,6}(?=\s|$)/g, '$1')
            .replace(/\s+/g, ' ')
            .trim()
        })
        .find((line) => line.length > 0) ?? ''
    title = Array.from(title).slice(0, 80).join('').trim()
    // Unwrapping inline markup can expose block markers; normalize to a fixed point.
  } while (title !== previous)
  return title
}
