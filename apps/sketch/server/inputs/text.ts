export function cutHead(text: string, max = 60_000): string {
  return text.length <= max
    ? text
    : `${text.slice(0, max)}\n[cut: ${text.length - max} more characters]`
}

const MAX_RESULT_CHARS = 32_768

export function truncate(text: string, max = MAX_RESULT_CHARS): string {
  if (text.length <= max) return text
  const head = Math.min(1024, max)
  const tail = max - head
  return `${text.slice(0, head)}\n[… ${text.length - max} chars truncated …]\n${tail ? text.slice(-tail) : ''}`
}
