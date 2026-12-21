// Small, dependency-free readers for TypeScript source: enough to pull exports, JSDoc, signatures
// and tailwind-variants configs out of Bonyad's own files (which follow one style).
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
    .trim()
    .replace(/([^\s,;{([<|&=:])\s*\n\s*(?=[^\s}\])>|&])/g, '$1; ')
    .replace(/\s+/g, ' ')

function declarationSource(text, start, kind) {
  if (kind === 'interface' || kind === 'class') {
    const open = text.indexOf('{', start)
    return text.slice(start, matchBracket(text, open) + 1)
  }
  if (kind === 'type') {
    // Until the first blank line or a `;`-less end at depth 0.
    let depth = 0
    for (let i = start; i < text.length; i++) {
      const skipped = skipNonCode(text, i)
      if (skipped !== i) {
        i = skipped - 1
        continue
      }
      const c = text[i]
      if ('{[(<'.includes(c)) depth++
      else if ('}])>'.includes(c)) depth--
      else if (
        depth === 0 &&
        (c === ';' || (c === '\n' && text[i + 1] === '\n'))
      )
        return text.slice(start, i).trim()
    }
    return text.slice(start).trim()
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
    return oneLine(text.slice(start, body === -1 ? close + 1 : body))
  }
  // const: the first line (or the destructuring) is enough.
  const end = text.indexOf('\n', start)
  return text.slice(start, end === -1 ? undefined : end).trim()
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
