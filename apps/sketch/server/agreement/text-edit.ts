import type { LiteralHit } from './source.ts'

import { findLiterals, jsxRangeAt } from './source.ts'

type EditPlan =
  | { kind: 'patch'; hit: LiteralHit }
  | { kind: 'none' }
  | { kind: 'ambiguous'; hits: LiteralHit[] }

export function planTextEdit(
  files: Record<string, string>,
  ref: { file: string; line: number; col: number; tag: string },
  oldText: string,
): EditPlan {
  const hits = findLiterals(files, oldText).filter((hit) => !hit.data)
  if (!hits.length) return { kind: 'none' }
  const source = files[ref.file]
  const range =
    source === undefined ? null : jsxRangeAt(source, ref.line, ref.col)
  const candidates = hits.filter(
    (hit) =>
      (hit.file === ref.file &&
        range &&
        hit.line >= range.start &&
        hit.line <= range.end) ||
      // A header is `header: '…'` or a sortable one's `<header.DataTableColumnHeader title="…" />`.
      (ref.tag === 'th'
        ? hit.prop === 'header' || hit.prop === 'title'
        : hit.prop === 'label' || hit.prop === 'title'),
  )
  return candidates.length === 1
    ? { kind: 'patch', hit: candidates[0] }
    : { kind: 'ambiguous', hits }
}

export function applyEdit(
  source: string,
  hit: LiteralHit,
  newText: string,
): string {
  const original = source.slice(hit.start, hit.end)
  const json = JSON.stringify(newText)
  const hasControl = [...newText].some((char) => char < ' ')
  let replacement: string
  if (hit.kind === 'string') {
    const quote = original[0]
    let value = json.slice(1, -1)
    if (quote !== '"') value = value.replaceAll(quote, `\\${quote}`)
    if (quote === '`') value = value.replaceAll('${', '\\${')
    replacement = `${quote}${value}${quote}`
  } else if (hit.kind === 'jsx-attr') {
    // JSX attribute line breaks are folded by the compiler unless expressed as a string.
    replacement =
      newText.includes(original[0]) || newText.includes('&') || hasControl
        ? `{${json}}`
        : `${original[0]}${newText}${original[0]}`
  } else {
    const leading = original.match(/^\s*/)?.[0] ?? ''
    const trailing = original.match(/\s*$/)?.[0] ?? ''
    const value =
      !newText ||
      newText.trim() !== newText ||
      /[{}<>&]/.test(newText) ||
      hasControl
        ? `{${json}}`
        : newText
    replacement = `${leading}${value}${trailing}`
  }
  return source.slice(0, hit.start) + replacement + source.slice(hit.end)
}
