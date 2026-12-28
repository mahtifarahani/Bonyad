// Additional static checks for faults seen in real Ravand panels:
// - tab-index: a tab layout route without an index route (blank page below the tabs)
// - utc-day: a day string built from local time via toISOString().slice(0, 10)
// - conditional-required: a required schema field rendered only under a condition
import { posix } from 'node:path'

import { closing } from './filter-options.js'

export interface TabIndexHit {
  file: string
  line: number
  childDir: string
  firstTab?: string
}

export interface UtcDayHit {
  index: number
  expr: string
}

export interface ConditionalRequiredHit {
  index: number
  field: string
  schema: string
}

const lineOf = (text: string, index: number) =>
  text.slice(0, index).split('\n').length

/** Resolves a relative or `@/` import from `fromFile` to a key in `sources`. */
function resolveSourcePath(
  fromFile: string,
  specifier: string,
  sources: Map<string, string>,
): string | undefined {
  let base: string
  if (specifier.startsWith('@/')) base = specifier.slice(2)
  else if (specifier.startsWith('.'))
    base = posix.normalize(posix.join(posix.dirname(fromFile), specifier))
  else return undefined
  base = base.replace(/\.(?:[cm]?js|tsx?)$/, '')
  for (const ext of ['.tsx', '.ts', '/index.tsx', '/index.ts']) {
    const candidate = `${base}${ext}`
    if (sources.has(candidate)) return candidate
  }
  return undefined
}

/**
 * Finds tab layout routes in `routes/` that have no `index.tsx` / `index.ts`
 * (and no `beforeLoad` redirect), so opening the parent URL leaves the area
 * below the tabs blank.
 */
export function missingTabIndex(
  all: string[],
  sources: () => Map<string, string>,
): TabIndexHit[] {
  const allSet = new Set(all)
  const routeFiles = all.filter((f) => f.startsWith('routes/'))
  const hits: TabIndexHit[] = []

  for (const file of routeFiles) {
    const base = posix.basename(file)
    const dir = posix.dirname(file)
    let childDir: string | undefined

    if (/^__layout\.tsx?$/.test(base)) {
      childDir = dir
    } else if (
      !/^(__root|index)\.tsx?$/.test(base) &&
      !/\.(?:lazy|route)\.tsx?$/.test(base)
    ) {
      const stem = base.replace(/\.tsx?$/, '')
      const candidate = `${dir}/${stem}`
      if (routeFiles.some((f) => f.startsWith(`${candidate}/`))) {
        childDir = candidate
      }
    }
    if (!childDir) continue

    // Already has an index route?
    if (
      allSet.has(`${childDir}/index.tsx`) ||
      allSet.has(`${childDir}/index.ts`) ||
      allSet.has(`${childDir}/index.lazy.tsx`)
    ) {
      continue
    }

    const map = sources()
    const text = map.get(file) ?? ''

    // Redirecting in beforeLoad is an intentional default tab.
    if (/\bbeforeLoad\b[\s\S]*?\bredirect\s*\(/.test(text)) continue

    // Direct child route files (not nested subdirectories, not __layout).
    const directChildren = routeFiles.filter((f) => {
      if (!f.startsWith(`${childDir}/`)) return false
      const rest = f.slice(childDir.length + 1)
      return !rest.includes('/') && !/^__layout\.tsx?$/.test(rest)
    })

    // Is this layout a tab layout?
    let isTabLayout = /\bTabLayout\b/.test(text)
    if (!isTabLayout) {
      // Check the imported component file (e.g. OrderDetailPage in modules/.../Detail/Page.tsx).
      const compName = /\bcomponent\s*:\s*([A-Z]\w*)/.exec(text)?.[1]
      if (compName) {
        const importRe = new RegExp(
          `import\\s+\\{[^}]*\\b${compName}\\b[^}]*\\}\\s+from\\s+['"]([^'"]+)['"]`,
        )
        const spec = importRe.exec(text)?.[1]
        const target = spec ? resolveSourcePath(file, spec, map) : undefined
        if (target && /\bTabLayout\b/.test(map.get(target) ?? '')) {
          isTabLayout = true
        }
      }
    }
    let firstTab: string | undefined
    for (const child of directChildren) {
      const childText = map.get(child) ?? ''
      if (/\bstaticData\s*:\s*\{[\s\S]*?\btab\s*:/.test(childText)) {
        isTabLayout = true
        firstTab ??= posix.basename(child)
      }
    }

    if (!isTabLayout) continue

    const lineMatch = /\bcreateFileRoute\s*\(/.exec(text)
    hits.push({
      file,
      line: lineMatch ? lineOf(text, lineMatch.index) : 1,
      childDir,
      firstTab,
    })
  }

  return hits
}

const UTC_DAY_RE =
  /\.toISOString\s*\(\s*\)\s*\.(?:slice\s*\(\s*0\s*,\s*10\s*\)|substring\s*\(\s*0\s*,\s*10\s*\)|split\s*\(\s*['"]T['"]\s*\)\s*\[\s*0\s*\])/g

/**
 * Finds `toISOString().slice(0, 10)` (and `substring(0, 10)` / `split('T')[0]`)
 * built from local time (`new Date()`, `new Date(Date.now() …)`, `new Date(y, m, …)`,
 * or a local-time variable). Pure UTC dates (`Date.UTC`, `'…Z'`, `setUTC*`, or a
 * `Date` parameter) are ignored.
 */
export function utcDayCalls(text: string): UtcDayHit[] {
  const hits: UtcDayHit[] = []
  for (const match of text.matchAll(UTC_DAY_RE)) {
    const start = match.index
    const before = text.slice(Math.max(0, start - 160), start).trimEnd()

    // Case 1: direct `new Date(...)` right before `.toISOString()`.
    if (before.endsWith(')')) {
      const open = findMatchingOpen(text, start - 1)
      if (open !== -1) {
        const prefix = text.slice(Math.max(0, open - 20), open)
        if (/\bnew\s+Date\s*$/.test(prefix)) {
          const inner = text.slice(open + 1, start - 1).trim()
          if (isLocalDateArgs(inner)) {
            hits.push({ index: start, expr: `new Date(${inner})${match[0]}` })
          }
          continue
        }
      }
    }

    // Case 2: `<ident>.toISOString().slice(0, 10)`.
    const ident = /(\b[A-Za-z_$][\w$]*)$/.exec(before)?.[1]
    if (!ident) continue

    // Look back within the enclosing block/function (~600 chars) for how `ident` was made.
    const windowStart = Math.max(0, start - 600)
    const context = text.slice(windowStart, start)

    // Explicit UTC manipulation on this variable: not a local-time bug.
    if (new RegExp(`\\b${ident}\\s*\\.\\s*setUTC\\w+\\s*\\(`).test(context)) {
      continue
    }

    // Local setter on this variable (e.g. `d.setMonth(...)`, `d.setDate(...)`).
    if (
      new RegExp(
        `\\b${ident}\\s*\\.\\s*set(?:Date|Month|FullYear|Hours|Minutes|Seconds|Milliseconds)\\s*\\(`,
      ).test(context)
    ) {
      hits.push({ index: start, expr: `${ident}${match[0]}` })
      continue
    }

    // Declaration `const/let <ident> = new Date(...)`.
    const declRe = new RegExp(
      `\\b(?:const|let|var)\\s+${ident}\\s*=\\s*new\\s+Date\\s*\\(`,
      'g',
    )
    let lastDecl: RegExpExecArray | null = null
    for (const m of context.matchAll(declRe)) lastDecl = m
    if (lastDecl) {
      const openIdx = windowStart + lastDecl.index + lastDecl[0].length - 1
      const closeIdx = closing(text, openIdx)
      const inner = text.slice(openIdx + 1, closeIdx).trim()
      if (isLocalDateArgs(inner)) {
        hits.push({ index: start, expr: `${ident}${match[0]}` })
      }
    }
  }
  return hits
}

function findMatchingOpen(text: string, closeIdx: number): number {
  // Skip whitespace before `)`
  let i = closeIdx
  while (i >= 0 && /\s/.test(text[i])) i--
  if (text[i] !== ')') return -1
  let depth = 0
  for (; i >= 0; i--) {
    if (text[i] === ')') depth++
    else if (text[i] === '(') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

/** True when `new Date(inner)` produces a local-time Date rather than an explicit UTC date. */
function isLocalDateArgs(inner: string): boolean {
  if (inner === '') return true
  if (/\bDate\.UTC\b/.test(inner)) return false
  if (/T[\d:.]+Z['"`]/.test(inner)) return false
  if (/\bDate\.now\s*\(\s*\)/.test(inner)) return true
  // `new Date(year, month, ...)` (2+ top-level comma-separated args) is local time.
  let depth = 0
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i]
    if (ch === '(' || ch === '[' || ch === '{') depth++
    else if (ch === ')' || ch === ']' || ch === '}') depth--
    else if (ch === ',' && depth === 0) return true
  }
  return false
}

/**
 * Finds required fields in a Zod form schema that are only rendered conditionally
 * inside a `useAppForm` component (e.g. behind `form.Subscribe` or `cond &&`/`cond ?`).
 * When hidden, validation fails with no visible field to show the error.
 */
export function conditionalRequiredFields(
  file: string,
  text: string,
  sources: () => Map<string, string>,
): ConditionalRequiredHit[] {
  if (!file.endsWith('.tsx')) return []
  if (!/\buseAppForm\s*\(/.test(text) || !/\.AppField\b/.test(text)) return []

  // Find the form's schema name from `validators: { onChange|onSubmit|onBlur: <name> }`.
  const schemaMatch =
    /\bvalidators\s*:\s*\{[^{}]*?\b(?:onChange|onSubmit|onBlur)\s*:\s*([A-Za-z_$][\w$]*)\b/.exec(
      text,
    )
  if (!schemaMatch) return []
  const schemaName = schemaMatch[1]

  const map = sources()
  const requiredFields = findRequiredSchemaFields(file, text, schemaName, map)
  if (!requiredFields.size) return []

  // Collect all `<form.AppField name="X">` occurrences and whether each is conditional.
  const fieldUsages = new Map<
    string,
    { index: number; conditional: boolean }[]
  >()
  for (const match of text.matchAll(
    /<\w+\.AppField\b[^>]*\bname\s*=\s*['"]([A-Za-z_$][\w$]*)['"]/g,
  )) {
    const field = match[1]
    if (!requiredFields.has(field)) continue
    const list = fieldUsages.get(field) ?? []
    list.push({
      index: match.index,
      conditional: isConditionallyRendered(text, match.index),
    })
    fieldUsages.set(field, list)
  }

  const hits: ConditionalRequiredHit[] = []
  for (const [field, usages] of fieldUsages) {
    // Only warn when EVERY render of this field is conditional, and it is not
    // rendered in both branches of a ternary (which would give 2+ usages).
    if (usages.length === 1 && usages[0].conditional) {
      hits.push({ index: usages[0].index, field, schema: schemaName })
    }
  }
  return hits
}

function findRequiredSchemaFields(
  file: string,
  text: string,
  schemaName: string,
  sources: Map<string, string>,
): Set<string> {
  // Check local definition first, then imported file.
  let schemaText: string | undefined
  const declRe = new RegExp(
    `\\b(?:const|let|var)\\s+${schemaName}\\s*=\\s*z\\s*\\.\\s*object\\s*\\(\\s*\\{`,
  )
  let decl = declRe.exec(text)
  if (decl) {
    schemaText = text
  } else {
    const importRe = new RegExp(
      `import\\s+\\{[^}]*\\b${schemaName}\\b[^}]*\\}\\s+from\\s+['"]([^'"]+)['"]`,
    )
    const spec = importRe.exec(text)?.[1]
    const target = spec ? resolveSourcePath(file, spec, sources) : undefined
    if (target) {
      const targetText = sources.get(target) ?? ''
      decl = declRe.exec(targetText)
      if (decl) schemaText = targetText
    }
  }
  if (!decl || !schemaText) return new Set()

  const openBrace = decl.index + decl[0].length - 1
  const closeBrace = closing(schemaText, openBrace)
  const body = schemaText.slice(openBrace + 1, closeBrace)

  const required = new Set<string>()
  for (const [key, expr] of splitObjectEntries(body)) {
    if (!isOptionalZodExpr(expr)) required.add(key)
  }
  return required
}

/** Splits top-level `key: value` entries of a JS object literal body. */
function splitObjectEntries(body: string): [string, string][] {
  const entries: [string, string][] = []
  let depth = 0
  let start = 0
  for (let i = 0; i <= body.length; i++) {
    const ch = body[i]
    if (i === body.length || (ch === ',' && depth === 0)) {
      const part = body.slice(start, i).trim()
      const m = /^([A-Za-z_$][\w$]*)\s*:\s*([\s\S]+)$/.exec(part)
      if (m) entries.push([m[1], m[2].trim()])
      start = i + 1
    } else if (ch === '(' || ch === '[' || ch === '{') depth++
    else if (ch === ')' || ch === ']' || ch === '}') depth--
  }
  return entries
}

/** True when a Zod field expression allows `undefined` (optional, nullish, default, catch). */
function isOptionalZodExpr(expr: string): boolean {
  // Check chained methods at paren depth 0.
  let depth = 0
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i]
    if (ch === '(' || ch === '[' || ch === '{') depth++
    else if (ch === ')' || ch === ']' || ch === '}') depth--
    else if (depth === 0 && ch === '.') {
      if (/^\.(?:optional|nullish|default|catch)\s*\(/.test(expr.slice(i))) {
        return true
      }
    }
  }
  return false
}

/**
 * True when `<form.AppField>` at `index` sits directly inside a conditional JSX
 * branch (`cond && (...)`, `cond ? (...) : ...`, or a `<form.Subscribe>` callback
 * that branches with `?` / `&&`).
 */
function isConditionallyRendered(text: string, index: number): boolean {
  // Walk backwards up to 400 chars looking for an enclosing `{` or `=>` that
  // introduces a conditional (`&&` or `?`) before the AppField.
  const start = Math.max(0, index - 400)
  const before = text.slice(start, index)

  // Find the nearest unclosed `{` or `(` before `index`.
  let braceDepth = 0
  let parenDepth = 0
  for (let i = before.length - 1; i >= 0; i--) {
    const ch = before[i]
    if (ch === '}') braceDepth++
    else if (ch === '{') {
      if (braceDepth === 0) {
        const segment = before.slice(i + 1)
        if (hasConditionalGuard(segment)) return true
        // Keep checking one level further out in case of `<form.Subscribe>{(v) => v && (<AppField...`
        continue
      }
      braceDepth--
    } else if (ch === ')') parenDepth++
    else if (ch === '(') {
      if (parenDepth === 0) {
        const segment = before.slice(i + 1)
        if (hasConditionalGuard(segment)) return true
      } else {
        parenDepth--
      }
    }
  }
  return false
}

function hasConditionalGuard(segment: string): boolean {
  // Strip inner JSX tags so attributes like `className={a ? 'x' : 'y'}` don't confuse us.
  const withoutTags = segment.replace(/<[^<>]*>/g, ' ')
  // Look for `&&` or `?` followed only by whitespace / parens (opening the JSX branch).
  return /(?:&&|\?)\s*[\s(]*$/.test(withoutTags)
}
