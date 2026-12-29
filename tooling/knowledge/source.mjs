// Small, dependency-free readers for TypeScript source: enough to pull exports, JSDoc, signatures
// and tailwind-variants configs out of Bonyad's own files (which follow one style).
// (The workspace's TypeScript 7 is the native compiler and has no JS API, so this stays a careful
// bracket-aware scanner instead of an AST walk.)
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

export const read = (path) => readFileSync(path, 'utf8')

/** Index just past the string / template / comment starting at `i`, or `i` if none starts there. */
function skipNonCode(text, i) {
  const c = text[i]
  if (c === '/' && text[i + 1] === '/') {
    const end = text.indexOf('\n', i)
    return end === -1 ? text.length : end
  }
  if (c === '/' && text[i + 1] === '*') {
    const end = text.indexOf('*/', i + 2)
    return end === -1 ? text.length : end + 2
  }
  if (c === '"' || c === "'" || c === '`') {
    for (let j = i + 1; j < text.length; j++) {
      if (text[j] === '\\') j++
      else if (text[j] === c) return j + 1
    }
    return text.length
  }
  return i
}

/** The index of the bracket that closes the one at `open` (`{`, `(`, `[` or `<`). */
export function matchBracket(text, open) {
  const pairs = { '{': '}', '(': ')', '[': ']', '<': '>' }
  const opener = text[open]
  const closer = pairs[opener]
  let depth = 0
  for (let i = open; i < text.length; i++) {
    const skipped = skipNonCode(text, i)
    if (skipped !== i) {
      i = skipped - 1
      continue
    }
    if (text[i] === opener) depth++
    else if (text[i] === closer && --depth === 0) return i
  }
  return -1
}

/** Keys at the top level of an object literal's body (`{ a: …, "b-c": … }` → ['a', 'b-c']). */
export function topLevelKeys(objectText) {
  const keys = []
  let depth = 0
  let expectKey = true
  for (let i = 0; i < objectText.length; i++) {
    const skipped = skipNonCode(objectText, i)
    if (
      skipped !== i &&
      !(expectKey && depth === 0 && /["']/.test(objectText[i]))
    ) {
      i = skipped - 1
      continue
    }
    const c = objectText[i]
    if ('{[('.includes(c)) depth++
    else if ('}])'.includes(c)) depth--
    else if (c === ',' && depth === 0) expectKey = true
    else if (expectKey && depth === 0 && /[\w"']/.test(c)) {
      const match = /^(?:"([^"]+)"|'([^']+)'|([\w$]+))\s*:/.exec(
        objectText.slice(i),
      )
      if (match) {
        keys.push(match[1] ?? match[2] ?? match[3])
        i += match[0].length - 1
      }
      expectKey = false
    }
  }
  return keys
}

/** The `/** … *\/` block right before `index` (only whitespace between), parsed. */
export function jsdocBefore(text, index) {
  let end = index
  while (end > 0 && /\s/.test(text[end - 1])) end--
  if (text.slice(end - 2, end) !== '*/') return undefined
  const start = text.lastIndexOf('/**', end)
  if (start === -1) return undefined
  return parseJsdoc(text.slice(start + 3, end - 2))
}

/** `{ description, examples[], tags{} }` from a JSDoc body. */
export function parseJsdoc(body) {
  const lines = body.split('\n').map((line) => line.replace(/^\s*\* ?/, ''))
  const description = []
  const examples = []
  const tags = {}
  let current = null
  for (const line of lines) {
    const tag = /^@(\w+)\s*(.*)$/.exec(line.trim())
    if (tag) {
      current = { name: tag[1], lines: tag[2] ? [tag[2]] : [] }
      if (tag[1] === 'example') examples.push(current)
      else tags[tag[1]] = current
      continue
    }
    if (current) current.lines.push(line)
    else description.push(line)
  }
  const text = (parts) => parts.join('\n').replace(/^\n+|\s+$/g, '')
  return {
    description: text(description).trim(),
    examples: examples.map((example) => text(example.lines)),
    tags: Object.fromEntries(
      Object.entries(tags).map(([name, tag]) => [name, text(tag.lines)]),
    ),
  }
}

/** Names in `export { a, type B, c as d }` statements (the exported name, without `type`). */
export function exportListNames(text) {
  const names = []
  for (const match of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}/gm)) {
    for (const part of match[1].split(',')) {
      const name = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .pop()
        ?.trim()
      if (name) names.push(name)
    }
  }
  for (const match of text.matchAll(
    /^export\s+(?:async\s+)?(?:function|const|class|interface|type)\s+([\w$]+)/gm,
  )) {
    names.push(match[1])
  }
  return [...new Set(names)]
}

/**
 * Every export of a file with whether it is a type (`[{ name, isType }]`): names in
 * `export type { … }`, `type X` specifiers and `export interface` / `export type` declarations are
 * types, and so is a name in a plain `export { … }` whose declaration is a type or interface.
 */
export function exportEntries(text) {
  const entries = new Map()
  const add = (name, isType) => {
    if (name && !entries.has(name)) entries.set(name, isType)
  }
  const declaredAsType = (name) =>
    new RegExp(
      `^(?:export\\s+)?(?:declare\\s+)?(?:type|interface)\\s+${name.replace(/\$/g, '\\$')}\\b`,
      'm',
    ).test(text)
  for (const match of text.matchAll(
    /^export\s+(type\s+)?\{([^}]*)\}(?!\s*from)/gm,
  )) {
    for (const part of match[2].split(',')) {
      const trimmed = part.trim()
      if (!trimmed) continue
      const typeSpecifier = trimmed.startsWith('type ')
      const [local, exported = local] = trimmed
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .map((s) => s.trim())
      add(exported, Boolean(match[1]) || typeSpecifier || declaredAsType(local))
    }
  }
  for (const { names } of reExports(text))
    for (const { exported, isType } of names) add(exported, isType)
  for (const match of text.matchAll(
    /^export\s+(?:declare\s+)?(?:(async\s+)?(function|const|let|class)|(interface|type))\s+([\w$]+)/gm,
  ))
    add(match[4], Boolean(match[3]))
  for (const match of text.matchAll(/^export\s+const\s+\{([^}]*)\}/gm))
    for (const part of match[1].split(','))
      add(part.trim().split(':').pop()?.trim(), false)
  return [...entries].map(([name, isType]) => ({ name, isType }))
}

/** `export { a, b as c } from './x'` statements: `[{ names: [[local, exported]], from }]`. */
export function reExports(text) {
  return [
    ...text.matchAll(
      /^export\s+(type\s+)?\{([^}]*)\}\s+from\s+['"]([^'"]+)['"]/gm,
    ),
  ].map((match) => ({
    typeOnly: Boolean(match[1]),
    from: match[3],
    names: match[2]
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const isType = part.startsWith('type ')
        const [local, exported = local] = part
          .replace(/^type\s+/, '')
          .split(/\s+as\s+/)
          .map((s) => s.trim())
        return { local, exported, isType: isType || Boolean(match[1]) }
      }),
  }))
}

/** Resolves a relative TS import from `fromFile` to a file on disk. */
export function resolveImport(fromFile, specifier) {
  const base = resolve(dirname(fromFile), specifier)
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
  ]) {
    if (existsSync(candidate) && !candidate.endsWith('/')) {
      try {
        if (read(candidate) !== undefined) return candidate
      } catch {
        // a directory
      }
    }
  }
  return undefined
}

/**
 * The declaration of `name` in a file: its kind, JSDoc, and source text (the header for functions
 * and consts, the whole body for interfaces and types).
 */
export function findDeclaration(text, name) {
  const escaped = name.replace(/\$/g, '\\$')
  const patterns = [
    [
      'function',
      new RegExp(`^export\\s+(?:async\\s+)?function\\s+${escaped}\\b`, 'm'),
    ],
    ['function', new RegExp(`^(?:async\\s+)?function\\s+${escaped}\\b`, 'm')],
    ['interface', new RegExp(`^export\\s+interface\\s+${escaped}\\b`, 'm')],
    ['interface', new RegExp(`^interface\\s+${escaped}\\b`, 'm')],
    ['type', new RegExp(`^export\\s+type\\s+${escaped}\\b`, 'm')],
    ['type', new RegExp(`^type\\s+${escaped}\\b`, 'm')],
    ['class', new RegExp(`^export\\s+class\\s+${escaped}\\b`, 'm')],
    ['const', new RegExp(`^export\\s+const\\s+${escaped}\\b`, 'm')],
    ['const', new RegExp(`^const\\s+${escaped}\\b`, 'm')],
    [
      'const',
      new RegExp(`^export\\s+const\\s+\\{[^}]*\\b${escaped}\\b[^}]*\\}`, 'm'),
    ],
  ]
  for (const [kind, pattern] of patterns) {
    const match = pattern.exec(text)
    if (!match) continue
    const start = match.index
    return {
      kind,
      jsdoc: jsdocBefore(text, start),
      source: declarationSource(text, start, kind),
    }
  }
  return undefined
}

/** Joins a multi-line header into one line; a line break between type members becomes `; `. */
const oneLine = (source) =>
  source
    // On one line, a `//` comment (a lint directive) would hide the rest of the code.
    .replace(/^\s*\/\/.*$/gm, '')
    .trim()
    .replace(/(?<!\*\/)(?<=[^\s,;{([<|&=:])\s*\n\s*(?=[^\s}\])>|&])/g, '; ')
    .replace(/\s+/g, ' ')
    // Trailing commas of multi-line lists: `{ a, b, }` → `{ a, b }`, `f(x, )` → `f(x)`.
    .replace(/,\s*\)/g, ')')
    .replace(/,\s*\}/g, ' }')
    .replace(/,\s*>/g, '>')

/** A `>` that ends `=>` (an arrow), not a closing angle bracket. */
const isArrow = (text, i) => text[i] === '>' && text[i - 1] === '='

/** A line that starts a new top-level statement (so the one before it has ended). */
const STATEMENT_START =
  /^(?:export|import|const|let|var|function|async|type|interface|class|declare|\/\*\*|\/\/)\b|^\/\*\*|^\/\//

/**
 * The end of the statement starting at `start`: a `;` at depth 0, a blank line, or a line break
 * before a new top-level statement. `=>` never counts as a bracket; `<` / `>` only when `angles`.
 */
export function statementEnd(text, start, { angles = false } = {}) {
  let depth = 0
  for (let i = start; i < text.length; i++) {
    const skipped = skipNonCode(text, i)
    if (skipped !== i) {
      i = skipped - 1
      continue
    }
    const c = text[i]
    if ('{[('.includes(c) || (angles && c === '<')) depth++
    else if ('}])'.includes(c) || (angles && c === '>' && !isArrow(text, i)))
      depth = Math.max(0, depth - 1)
    else if (depth === 0 && c === ';') return i
    else if (depth === 0 && c === '\n') {
      if (text[i + 1] === '\n') return i
      const next = text.slice(i + 1, i + 200)
      if (/^\S/.test(next) && STATEMENT_START.test(next)) return i
      if (/^[)}\]]/.test(next)) return i
    }
  }
  return text.length
}

/**
 * Entries of an object literal's body, at the top level: `[{ key, value }]`. Shorthand (`{ a }`)
 * has `value` equal to the key; a spread has key `...x` and no value.
 */
export function objectEntries(objectText) {
  const entries = []
  let depth = 0
  let from = 0
  const push = (part) => {
    const trimmed = part
      .replace(/^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*/g, '')
      .trim()
    if (!trimmed) return
    if (trimmed.startsWith('...')) return entries.push({ key: trimmed })
    const match =
      /^(?:"([^"]+)"|'([^']+)'|([\w$]+))\s*(?::\s*([\s\S]*))?$/.exec(trimmed)
    if (!match) {
      const method = /^([\w$]+)\s*\(/.exec(trimmed)
      if (method) entries.push({ key: method[1], value: trimmed })
      return
    }
    const key = match[1] ?? match[2] ?? match[3]
    entries.push({ key, value: match[4]?.trim() ?? key })
  }
  for (let i = 0; i < objectText.length; i++) {
    const skipped = skipNonCode(objectText, i)
    if (skipped !== i) {
      i = skipped - 1
      continue
    }
    const c = objectText[i]
    if ('{[('.includes(c)) depth++
    else if ('}])'.includes(c)) depth--
    else if (c === ',' && depth === 0) {
      push(objectText.slice(from, i))
      from = i + 1
    }
  }
  push(objectText.slice(from))
  return entries
}

/** `{ a, b: { c, d }, e: … }`: an object literal's keys, nested object literals to `depth`. */
export function objectShape(objectText, depth = 1) {
  const parts = objectEntries(objectText).map(({ key, value }) => {
    if (value === undefined || value === key) return key
    if (depth > 0 && value.startsWith('{')) {
      const close = matchBracket(value, 0)
      if (close !== -1)
        return `${key}: ${objectShape(value.slice(1, close), depth - 1)}`
    }
    return `${key}: …`
  })
  return `{ ${parts.join(', ')} }`
}

/**
 * The keys of the object a function body returns last (`return { a, b }` → ['a', 'b']), for
 * functions without a return type. `bodyOpen` is the index of the body's `{`.
 */
export function returnedKeys(text, bodyOpen) {
  const close = matchBracket(text, bodyOpen)
  if (close === -1) return undefined
  let depth = 0
  let found
  for (let i = bodyOpen + 1; i < close; i++) {
    const skipped = skipNonCode(text, i)
    if (skipped !== i) {
      i = skipped - 1
      continue
    }
    const c = text[i]
    if ('{[('.includes(c)) depth++
    else if ('}])'.includes(c)) depth--
    else if (depth === 0 && text.startsWith('return', i)) {
      const at = /^return\s*\{/.exec(text.slice(i, i + 20))
      if (at) {
        const open = i + at[0].length - 1
        found = objectEntries(
          text.slice(open + 1, matchBracket(text, open)),
        ).map((entry) => entry.key)
      }
    }
  }
  return found
}

function declarationSource(text, start, kind) {
  if (kind === 'interface' || kind === 'class') {
    const open = text.indexOf('{', start)
    return text.slice(start, matchBracket(text, open) + 1)
  }
  if (kind === 'type') {
    // A type alias may hold function types (`=>`) and generics: count every bracket, never `=>`.
    return text.slice(start, statementEnd(text, start, { angles: true })).trim()
  }
  if (kind === 'function') {
    const paren = text.indexOf('(', start)
    const close = matchBracket(text, paren)
    // The return type may itself contain braces: the body is the first `{` whose matching `}` ends
    // its line (a return type's `}` is followed by ` {` or ` | …`).
    let body = text.indexOf('{', close)
    while (body !== -1) {
      const end = matchBracket(text, body)
      if (end === -1 || text[end + 1] === undefined || text[end + 1] === '\n')
        break
      body = text.indexOf('{', end)
    }
    const header = oneLine(text.slice(start, body === -1 ? close + 1 : body))
    // No declared return type: say what the returned object holds, if it is a literal.
    if (body !== -1 && /\)$/.test(header)) {
      const keys = returnedKeys(text, body)
      if (keys?.length) return `${header} // returns { ${keys.join(', ')} }`
    }
    return header
  }
  return constSource(text, start)
}

/** A call whose arguments are long object literals, with those literals cut to their keys. */
function shortenCall(expression) {
  let out = ''
  for (let i = 0; i < expression.length; i++) {
    if (expression[i] === '{') {
      const close = matchBracket(expression, i)
      const inner = expression.slice(i + 1, close)
      if (close !== -1 && inner.length > 60) {
        out += objectShape(inner, 0)
        i = close
        continue
      }
    }
    out += expression[i]
  }
  return out
}

/**
 * A const's signature without its implementation: `export const x: T` when typed, the keys of an
 * object literal, or the (shortened) initializer call, all on one line.
 */
function constSource(text, start) {
  const statement = text.slice(start, statementEnd(text, start)).trim()
  const head = /^((?:export\s+)?const\s+)([\w$]+|\{[^}]*\})\s*(:)?\s*/.exec(
    statement,
  )
  if (!head) return oneLine(statement)
  const binding = oneLine(head[2])
  let rest = statement.slice(head[0].length)
  // `const x: Type = …`: the type is the signature.
  if (head[3]) {
    const eq = findTopLevel(rest, '=')
    return `${head[1]}${binding}: ${oneLine(eq === -1 ? rest : rest.slice(0, eq))}`
  }
  rest = rest.replace(/^=\s*/, '')
  if (rest.startsWith('{')) {
    const close = matchBracket(rest, 0)
    const shape = objectShape(rest.slice(1, close))
    const after = oneLine(rest.slice(close + 1))
    return `${head[1]}${binding} = ${shape}${after ? ` ${after}` : ''}`
  }
  const init = oneLine(rest).replace(/;$/, '')
  return `${head[1]}${binding} = ${init.length > 160 ? oneLine(shortenCall(rest)) : init}`
}

/** Index of the first `char` at bracket depth 0 (ignoring `=>` and `==`), or -1. */
function findTopLevel(text, char) {
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    const skipped = skipNonCode(text, i)
    if (skipped !== i) {
      i = skipped - 1
      continue
    }
    const c = text[i]
    if ('{[(<'.includes(c)) depth++
    else if ('}])'.includes(c) || (c === '>' && !isArrow(text, i))) depth--
    else if (
      depth === 0 &&
      c === char &&
      text[i + 1] !== '>' &&
      text[i + 1] !== '='
    )
      return i
  }
  return -1
}

/**
 * Module augmentations: `declare module '<name>' { interface X { … } }` →
 * `[{ module, name, source, jsdoc }]`, where `source` is the whole `declare module` block.
 */
export function moduleAugmentations(text) {
  const found = []
  for (const match of text.matchAll(
    /^declare\s+module\s+['"]([^'"]+)['"]\s*\{/gm,
  )) {
    const open = match.index + match[0].length - 1
    const close = matchBracket(text, open)
    const body = text.slice(open + 1, close)
    for (const inner of body.matchAll(/^\s*interface\s+([\w$]+)[^{]*\{/gm)) {
      found.push({
        module: match[1],
        name: inner[1],
        jsdoc: jsdocBefore(text, match.index),
        source: text.slice(match.index, close + 1),
      })
    }
  }
  return found
}

/** tailwind-variants configs in a file: `[{ name, variants: { key: [options] }, defaults }]`. */
export function tvConfigs(text) {
  const configs = []
  for (const match of text.matchAll(/const\s+(\w+)\s*=\s*tv\(\s*\{/g)) {
    const open = text.indexOf('{', match.index + match[0].length - 1)
    const object = text.slice(open + 1, matchBracket(text, open))
    const section = (key) => {
      const at = new RegExp(`(^|[\\s,{])${key}\\s*:\\s*\\{`).exec(object)
      if (!at) return undefined
      const sectionOpen = object.indexOf('{', at.index + at[0].length - 1)
      return object.slice(sectionOpen + 1, matchBracket(object, sectionOpen))
    }
    const variantsText = section('variants')
    const variants = {}
    if (variantsText) {
      for (const key of topLevelKeys(variantsText)) {
        const at = new RegExp(`(^|[\\s,{])["']?${key}["']?\\s*:\\s*\\{`).exec(
          variantsText,
        )
        if (!at) continue
        const optionsOpen = variantsText.indexOf(
          '{',
          at.index + at[0].length - 1,
        )
        variants[key] = topLevelKeys(
          variantsText.slice(
            optionsOpen + 1,
            matchBracket(variantsText, optionsOpen),
          ),
        )
      }
    }
    const defaultsText = section('defaultVariants')
    const defaults = {}
    if (defaultsText) {
      for (const pair of defaultsText.matchAll(
        /["']?([\w-]+)["']?\s*:\s*["']([^"']+)["']/g,
      ))
        defaults[pair[1]] = pair[2]
    }
    configs.push({ name: match[1], variants, defaults })
  }
  return configs
}

/** `data-slot="…"` values used in a file. */
export const dataSlots = (text) => [
  ...new Set([...text.matchAll(/data-slot="([\w-]+)"/g)].map((m) => m[1])),
]

export const pascal = (kebab) =>
  kebab
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('')
