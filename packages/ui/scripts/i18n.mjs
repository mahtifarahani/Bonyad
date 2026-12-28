// Persian for shadcn's generated text: a key → translation map applied by sync-shadcn.mjs.
//
//   JSX text      <Button>Submit</Button>            key "Submit"
//   string        placeholder="Enter your email"     key "Enter your email"
//                 { label: "Apple" }, toast("Saved")
//
// Keys are the text with whitespace collapsed. Only text that has a key changes, so code, class
// names and values without a key are never touched. `node scripts/i18n.mjs <files…>` lists the
// candidates that have no key yet.
import { readFileSync } from 'node:fs'

const collapse = (text) => text.replace(/\s+/g, ' ').trim()

// JSX text between `>`/`}` and `<`/`{`; double-quoted strings (shadcn's style).
const PATTERN = /(?<=[>}])([^<>{}"`]+)(?=[<{])|"((?:[^"\\\n]|\\.)*)"/g

/** Strings that are code, not text: class lists, imports, identifiers, CSS, URLs. */
function isCode(source, index, value) {
  const before = source.slice(Math.max(0, index - 40), index)
  // A screen reader reads these, however short: aria-label="breadcrumb".
  if (/\baria-(label|roledescription|valuetext)=$/.test(before)) return false
  if (
    /(className|class|from|import|href|src|id|htmlFor|name|type|variant|size|side|align|orientation|data-[\w-]+|role|value|defaultValue|mode|inputMode|autoComplete|dir|lang|key|form|accept|pattern)\s*=\s*$/.test(
      before,
    )
  )
    return true
  if (/(from|import)\s+$/.test(before)) return true
  if (/(cn|tv|cva|clsx)\(\s*$/.test(before)) return true
  if (!/[A-Za-z]/.test(value)) return true
  if (/^[a-z0-9:._/[\]()#%&*+=-]+$/.test(value)) return true // kebab, classes, keys
  // Class lists: lower-case words, some with `-`, `:` or `[`.
  if (
    !/[A-Z]/.test(value) &&
    value.split(' ').some((word) => /[-:[\]/]/.test(word)) &&
    !/[.,?!]$/.test(value)
  )
    return true
  if (/^use client$|must be used within/.test(value)) return true
  if (/^[&:,]|^\\n$/.test(value)) return true // type operators, escapes
  if (/^(https?:|\/|\.\/|@|#)/.test(value)) return true
  return false
}

export function candidates(source) {
  const found = new Set()
  for (const match of source.matchAll(PATTERN)) {
    const raw = match[1] ?? match[2]
    const key = collapse(raw)
    if (!key || isCode(source, match.index, key)) continue
    if (
      match[1] !== undefined &&
      /[=;()]|=>|&&|\|\|/.test(key.replace(/&\w+;/g, ''))
    )
      continue // code between braces
    found.add(key)
  }
  return [...found]
}

/** Replaces every text with a key in `map`. Returns the new source and the keys it used. */
export function translate(source, map) {
  const used = new Set()
  const out = source.replace(PATTERN, (whole, text, string, offset) => {
    if (text !== undefined) {
      const key = collapse(text)
      if (!key || !(key in map)) return whole
      used.add(key)
      const lead = /^\s*/.exec(text)[0]
      const trail = /\s*$/.exec(text)[0]
      return `${lead.includes('\n') ? lead : lead.replace(/ +/, ' ')}${map[key]}${trail.includes('\n') ? trail : trail.replace(/ +/, ' ')}`
    }
    const key = collapse(string)
    // An amount or a duration looks like code to `isCode`, but no code is `"$250.00"` or `"45s"`.
    const isAmount = /^(?:\$[\d.,]+|\d+s)$/.test(key)
    if (!(key in map) || (!isAmount && isCode(source, offset, key)))
      return whole
    used.add(key)
    return JSON.stringify(map[key])
  })
  return { source: out, used }
}

export const loadMap = (path) => {
  const { strings } = JSON.parse(readFileSync(path, 'utf8'))
  return strings
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const all = new Set()
  for (const file of process.argv.slice(2))
    for (const key of candidates(readFileSync(file, 'utf8'))) all.add(key)
  for (const key of [...all].sort()) console.log(key)
}
