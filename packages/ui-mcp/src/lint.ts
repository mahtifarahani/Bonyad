// Source-level @bonyad/ui rules, shared by `ui_doctor` and Sketch's design lint.
// Self-contained on purpose (no imports): Sketch loads this file straight from source.

export interface UiLintIssue {
  level: 'error' | 'warn'
  check: string
  file: string
  line: number
  message: string
  fix?: string
}

export interface UiLintOptions {
  /** Valid `@bonyad/ui/<subpath>` names (e.g. `button`, `lib/locale`, `lib/persian`). Omit to skip the subpath check. */
  validComponents?: ReadonlySet<string>
  /** A copied shadcn file (`components/ui/`): class helpers, physical classes and colours are its own. */
  isCopiedUi?: boolean
  /** Report `rtl` and `theme` as errors instead of warnings. */
  strictColours?: boolean
  /** Warn about Latin digits written inside Persian text (`65 متری`). */
  persianDigits?: boolean
}

/** Subpaths @bonyad/ui exports besides its components. */
export const UI_EXTRA_SUBPATHS: readonly string[] = [
  'styles.css',
  'theme.css',
  'lib/locale',
  'lib/persian',
  'lib/ui-strings',
  'hooks/use-mobile',
  'configs/components.json',
  'llms.txt',
  'llms-full.txt',
  'knowledge.json',
  'package.json',
]
const WILDCARD_SUBPATH = /^(?:configs|fonts|docs)\//

const blank = (text: string) => text.replace(/[^\n]/g, ' ')

/** CSS with every comment body replaced by spaces, so offsets and line numbers stay put. */
export function stripCssComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, blank)
}

// A `/` after one of these (or at the start) begins a regex literal, not a division.
const REGEX_BEFORE =
  /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\breturn|\btypeof|\bcase)\s*$/

/**
 * JS/TS source with every comment body replaced by spaces (newlines kept), so commented-out code
 * never reports and offsets and line numbers stay put. Strings, template literals and regex
 * literals are left alone.
 */
export function stripComments(source: string): string {
  let out = ''
  let i = 0
  // Each frame is the brace depth inside a template literal's `${…}`.
  const templates: number[] = []
  const n = source.length
  const template = () => {
    // Inside a template literal, from just after its opening backtick (or a closing `}`).
    while (i < n) {
      const c = source[i]!
      if (c === '\\') {
        out += source.slice(i, i + 2)
        i += 2
      } else if (c === '`') {
        out += c
        i++
        return
      } else if (c === '$' && source[i + 1] === '{') {
        out += '${'
        i += 2
        templates.push(0)
        return
      } else {
        out += c
        i++
      }
    }
  }
  while (i < n) {
    const c = source[i]!
    const next = source[i + 1]
    if (c === '/' && next === '/') {
      const end = source.indexOf('\n', i)
      const stop = end === -1 ? n : end
      out += blank(source.slice(i, stop))
      i = stop
    } else if (c === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      out += blank(source.slice(i, stop))
      i = stop
    } else if (c === '"' || c === "'") {
      let j = i + 1
      while (j < n && source[j] !== c && source[j] !== '\n')
        j += source[j] === '\\' ? 2 : 1
      out += source.slice(i, j + 1)
      i = j + 1
    } else if (c === '`') {
      out += c
      i++
      template()
    } else if (c === '{' && templates.length) {
      templates[templates.length - 1]!++
      out += c
      i++
    } else if (c === '}' && templates.length) {
      out += c
      i++
      if (templates[templates.length - 1] === 0) {
        templates.pop()
        template()
      } else templates[templates.length - 1]!--
    } else if (c === '/' && REGEX_BEFORE.test(out.slice(-12))) {
      let j = i + 1
      let inClass = false
      while (j < n && source[j] !== '\n') {
        const d = source[j]
        if (d === '\\') j++
        else if (d === '[') inClass = true
        else if (d === ']') inClass = false
        else if (d === '/' && !inClass) break
        j++
      }
      if (j < n && source[j] === '/') {
        out += source.slice(i, j + 1)
        i = j + 1
      } else {
        out += c
        i++
      }
    } else {
      out += c
      i++
    }
  }
  return out
}

/** 1-based line of `index` in `source`. */
export const lineAt = (source: string, index: number) => {
  let line = 1
  for (let i = 0; i < index; i++) if (source.charCodeAt(i) === 10) line++
  return line
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]!
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]!
      row[j] = Math.min(
        row[j]! + 1,
        row[j - 1]! + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
      previous = current
    }
  }
  return row[b.length]!
}

/** The valid subpath closest to `name`, when one is close enough to be a typo. */
export function closestSubpath(
  name: string,
  valid: Iterable<string>,
): string | undefined {
  let best: string | undefined
  let bestScore = Infinity
  const wanted = name.toLowerCase()
  for (const candidate of valid) {
    const score =
      candidate.includes(wanted) || wanted.includes(candidate)
        ? Math.abs(candidate.length - wanted.length) / 2
        : distance(wanted, candidate)
    if (score < bestScore) {
      best = candidate
      bestScore = score
    }
  }
  return best !== undefined && bestScore <= Math.max(2, wanted.length / 3)
    ? best
    : undefined
}

const UI_IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(@bonyad\/ui(?:\/[^'"]*)?)\1/g
const LUCIDE_IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]lucide-react(?:\/[^'"]*)?['"]/g
const CLASS_UTILS_IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](class-variance-authority|clsx|tailwind-merge|@\/lib\/utils)['"]/g
const AS_CHILD = /(?<=[\s{(,])asChild(?=\s*[=/>}\s])/g

// Only in code (a string, an arbitrary value, an argument), never in copy such as '#123 order'
// or a link such as href="#top".
const HEX = /(?<=['"`[(,:]\s*)#[0-9a-fA-F]{3,8}\b/g
const COLOUR_FUNCTION = /\b(?:rgb|hsl|oklch|oklab)a?\((?!\s*var\()[^)]*\)/g
// Tailwind palette colours (bg-red-500, text-emerald-600/80…): brand colours live only in theme.css.
const PALETTE_CLASS =
  /(?<![\w-])(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-\d{2,3})?(?![\w-])/g
// Names from other kits: Bonyad's status tokens are success, warning, info and destructive.
const STATUS_TOKEN =
  /(?<![\w-])(?:bg|text|border)-(?:danger|error|positive|negative)(?:-foreground)?(?![\w-])/g
// RTL and LTR: logical classes only.
const PHYSICAL_CLASS =
  /(?<![\w-])-?(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-(?:\d|px|auto|full|\[)|(?<![\w-])rounded-(?:[lr]|[tb][lr])(?:-(?:none|xs|sm|md|lg|xl|2xl|3xl|4xl))?(?![\w-])|(?<![\w-])(?:text-(?:left|right)|border-[lr])(?![\w-])/g
const PHYSICAL_HINT: Record<string, string> = {
  ml: 'ms',
  mr: 'me',
  pl: 'ps',
  pr: 'pe',
  left: 'start',
  right: 'end',
  'border-l': 'border-s',
  'border-r': 'border-e',
  'rounded-l': 'rounded-s',
  'rounded-r': 'rounded-e',
  'rounded-tl': 'rounded-ss',
  'rounded-tr': 'rounded-se',
  'rounded-bl': 'rounded-es',
  'rounded-br': 'rounded-ee',
  'scroll-ml': 'scroll-ms',
  'scroll-mr': 'scroll-me',
  'scroll-pl': 'scroll-ps',
  'scroll-pr': 'scroll-pe',
  'text-left': 'text-start',
  'text-right': 'text-end',
}
const PHYSICAL_KEYS = Object.keys(PHYSICAL_HINT).sort(
  (a, b) => b.length - a.length,
)

/** The logical prefix for a physical class (`ml-2` → `ms`), if there is one. */
export function logicalHint(className: string): string | undefined {
  const name = className.replace(/^-/, '')
  const key = PHYSICAL_KEYS.find((k) => name === k || name.startsWith(`${k}-`))
  return key && PHYSICAL_HINT[key]
}

/** The logical class for a physical one (`-mr-1` → `-me-1`, `rounded-r-md` → `rounded-e-md`). */
export function logicalClass(className: string): string | undefined {
  const sign = className.startsWith('-') ? '-' : ''
  const name = className.slice(sign.length)
  const key = PHYSICAL_KEYS.find((k) => name === k || name.startsWith(`${k}-`))
  return key && `${sign}${PHYSICAL_HINT[key]}${name.slice(key.length)}`
}

// A whole Latin number between Persian words, or opening a text that goes on in Persian: `65 متری`,
// `حداقل 3 حرف`, `ساعت 13:30`. Codes, versions and Latin names beside a digit never match.
const PERSIAN = '[\\u0621-\\u064A\\u067E\\u0686\\u0698\\u06A9\\u06AF\\u06CC]'
const NUMBER = '\\d+(?:[.,:/]\\d+)*'
const LATIN_NUMBER = new RegExp(
  `(?:^\\s*|${PERSIAN}[\\u200c\\u0654]?\\s+)(${NUMBER})(?=\\s+${PERSIAN})|${PERSIAN}[\\u200c\\u0654]?\\s+(${NUMBER})(?=\\s*$)`,
  'gu',
)
// `toPersianDigits('65 متری')`, `formatDigits(…)` and `formatNumber(…)` arguments are being converted already.
const CONVERTED =
  /\b(?:toPersianDigits|formatDigits|formatNumber|formatMoney)\(\s*$/

/** Where each `<CardTitle>` is that takes a muted colour from an element around it. */
function mutedCardTitles(code: string): number[] {
  const found = new Set<number>()
  for (const m of code.matchAll(/<([A-Za-z][\w.]*)(?=\s)/g)) {
    const end = openingTagEnd(code, m.index)
    const tag = code.slice(m.index, end)
    // `**:[svg]:text-muted-foreground` and `hover:…` don't colour the text inside.
    if (tag.endsWith('/>') || !/(?<=["'`\s])text-muted-foreground\b/.test(tag))
      continue
    const close = closingTagStart(code, m[1]!, end)
    for (const title of code
      .slice(end, close)
      .matchAll(/<CardTitle(?=[\s>])/g)) {
      const at = end + title.index
      const own = code.slice(at, openingTagEnd(code, at))
      if (!/\btext-(?:card-)?foreground\b/.test(own)) found.add(at)
    }
  }
  return [...found]
}

/** End (exclusive) of the JSX opening tag at `start`: its `>` outside braces and quotes. */
function openingTagEnd(code: string, start: number): number {
  let depth = 0
  for (let i = start; i < code.length; i++) {
    const c = code[i]!
    if (c === '{') depth++
    else if (c === '}') depth--
    else if (depth === 0 && (c === '"' || c === "'")) {
      // `className="[&>svg]:size-4"`
      const close = code.indexOf(c, i + 1)
      if (close === -1) return code.length
      i = close
    } else if (c === '>' && depth === 0) return i + 1
  }
  return code.length
}

/** Start of the tag that closes `<name>` whose children begin at `from`, past nested ones. */
function closingTagStart(code: string, name: string, from: number): number {
  let depth = 1
  for (const t of code
    .slice(from)
    .matchAll(
      new RegExp(`<(/?)${name.replaceAll('.', '\\.')}(?=[\\s>/])`, 'g'),
    )) {
    const at = from + t.index
    if (t[1]) depth--
    else if (!code.slice(at, openingTagEnd(code, at)).endsWith('/>')) depth++
    if (depth === 0) return at
  }
  return code.length
}

// Buttons that take their name from their children. Others (`RowAction`, `CreateButton`,
// `ConfirmButton`, `SidebarTrigger`, `DialogClose`…) are left alone: they may name themselves.
const NAMED_BY_CHILDREN =
  /<(Button|InputGroupButton|button|\w+Trigger)(?=[\s>])/g
// `{…}` spreads may bring the name; an id may belong to a `<label htmlFor>`.
const MAY_HAVE_NAME =
  /(?<=\s)\{\s*\.\.\.|(?<![\w.-])(?:aria-label|aria-labelledby|title|id|children)\s*=|(?<![\w.-])aria-hidden(?=[\s=/>])/
const ICON = /<(?:[\w.]+\.)?(?:Icon[A-Z\d]?\w*|\w+Icon|icon)(?=[\s/>])/g

/** `children` are only icons: `<IconX />`, an `<svg>`, or a choice between them. */
function onlyIcons(children: string): boolean {
  let rest = children
  let icons = 0
  for (;;) {
    ICON.lastIndex = 0
    const m = ICON.exec(rest)
    if (!m) break
    const end = openingTagEnd(rest, m.index)
    const tag = rest.slice(m.index, end)
    if (
      !tag.endsWith('/>') ||
      MAY_HAVE_NAME.test(tag.replace('aria-hidden', ''))
    )
      return false
    rest = rest.slice(0, m.index) + rest.slice(end)
    icons++
  }
  rest = rest.replace(/<svg\b[\s\S]*?<\/svg>/g, (svg) => {
    if (/<(?:title|text)\b|aria-label/.test(svg)) return svg
    icons++
    return ''
  })
  if (!icons) return false
  // What is left of `{open ? <IconX /> : <IconMenu />}` and `{busy && <IconLoader />}`.
  const choice =
    /\{\s*(?:[^{}<>?'"`]+\?\s*(?:\(\s*\))?\s*:\s*(?:\(\s*\)|null)?|[^{}<>'"`]+&&\s*(?:\(\s*\))?|)\s*\}/g
  return !rest.replace(choice, '').trim()
}

// `hidden sm:inline` or `max-sm:hidden`: text that isn't there on a phone names nothing there.
const HIDDEN_ON_PHONE =
  /<(span|div|p)\b[^<>]*\bclassName="(?:[^"]*\s)?(?:max-(?:sm|md|lg):)?hidden(?:\s[^"]*)?"[^<>]*>[^<]*<\/\1>/g

/** Where each button is that holds only an icon and says its name nowhere (at least on a phone). */
function namelessButtons(code: string): number[] {
  const found: number[] = []
  // UI SDK's tooltip names a trigger that has no name of its own.
  const tooltips = [...code.matchAll(/<Tooltip(?=[\s>])/g)].map(({ index }) => [
    index,
    closingTagStart(code, 'Tooltip', openingTagEnd(code, index)),
  ])
  for (const m of code.matchAll(NAMED_BY_CHILDREN)) {
    const end = openingTagEnd(code, m.index)
    const tag = code.slice(m.index, end)
    if (tag.endsWith('/>') || MAY_HAVE_NAME.test(tag)) continue
    // A trigger may name itself (`SidebarTrigger`), unless it renders one of our buttons.
    if (
      m[1]!.endsWith('Trigger') &&
      !/\brender=\{\s*\(?\s*<(?:Button|InputGroupButton|button)\b[^<]*\/>\s*\)?\s*\}/.test(
        tag,
      )
    )
      continue
    const children = code.slice(end, closingTagStart(code, m[1]!, end))
    const onPhone = children.replace(HIDDEN_ON_PHONE, '')
    // A tooltip only describes a button that has text, also when a phone doesn't show that text.
    if (
      onPhone === children &&
      tooltips.some(([from, to]) => m.index > from! && m.index < to!)
    )
      continue
    if (onlyIcons(onPhone)) found.push(m.index)
  }
  return found
}

// Names a position in a list usually has.
const INDEX_NAME = /^(?:i|j|k|n|idx|index|\w+Index)$/

/** The parts of the code where `name` is a list's index: `rows.map((row, i) => …)`, `for (let i = 0…`. */
function isIndex(code: string, at: number, name: string): boolean {
  if (!INDEX_NAME.test(name)) return false
  const callback = new RegExp(
    `(?:\\.(?:map|flatMap|forEach)\\(|\\bArray\\s*\\.\\s*from\\((?:[^()]|\\([^()]*\\))*?,)\\s*(?:async\\s+)?\\(\\s*(?:\\w+|\\[[^\\]]*\\]|\\{[^}]*\\})\\s*(?::[^,()]*)?,\\s*${name}\\s*(?::\\s*number\\s*)?,?\\s*\\)\\s*(?::[^=]*)?=>`,
    'g',
  )
  for (const m of code.matchAll(callback)) {
    if (m.index > at) break
    if (at < expressionEnd(code, m.index + m[0].length, true, [])) return true
  }
  for (const m of code.matchAll(
    new RegExp(`\\bfor\\s*\\(\\s*let\\s+${name}\\s*=\\s*\\d`, 'g'),
  )) {
    if (m.index > at) break
    const body = code.indexOf('{', m.index)
    if (
      body !== -1 &&
      at > body &&
      at < expressionEnd(code, body + 1, true, [])
    )
      return true
  }
  return false
}

/**
 * Is `expression` surely a plain number: a literal, arithmetic, an index, `Math.…`, `….length` or
 * `random.int(1, 40)`? A name or a call that may give a formatted text never is.
 */
function isPlainNumber(code: string, at: number, expression: string): boolean {
  let e = expression.trim()
  for (;;) {
    const inner = /^(?:String)?\(([\s\S]*)\)$/.exec(e)?.[1]
    // `(a) + (b)` isn't wrapped.
    if (inner === undefined || expressionEnd(inner, 0, true, []) < inner.length)
      break
    e = inner.trim()
  }
  e = e.replace(/\.toString\(\)$/, '')
  // Quotes, conditions and comparisons may choose between texts.
  if (/['"`?=<>&|{}]/.test(e)) return false
  let call: string
  do {
    call = e
    e = e
      .replace(/\bMath\.\w+\([^()]*\)/g, '0')
      .replace(
        /\b(?:\w+\.)*(?:int|integer|randomInt|randInt)\(\s*[\d_]+\s*,\s*[\d_]+\s*\)/g,
        '0',
      )
      .replace(/(?<!\w)\(([^()]*)\)/g, (_, inner: string) =>
        /^[\w.\s]+$/.test(inner) ? inner : /[-+*/%]/.test(inner) ? '0' : inner,
      )
  } while (e !== call)
  if (e.includes('(')) return false
  // `NAMES[i % 3]` is a name, not a number.
  e = e.replace(/\[[^[\]]*\]/g, '')
  if (!/^[\w.\s\-+*/%]+$/.test(e)) return false
  const operands = e.split(/[-+*/%]/).map((part) => part.trim())
  const isNumber = (part: string) =>
    /^\d[\d_.]*$/.test(part) ||
    /^\w+(?:\.\w+)*\.length$/.test(part) ||
    isIndex(code, at, part)
  if (operands.length === 1) return isNumber(operands[0]!)
  // `city + 1` still ends in a Latin digit; `first + last` may be two texts.
  return /[-*/%]/.test(e) || operands.some(isNumber)
}

// `patient.nationalId`, `row.original.guardian_phone`: the server's digits. A bare `phone` may be formatted already.
const DIGITS_FIELD =
  /^\w+(?:(?:\?|!)?\.\w+)*(?:\?|!)?\.(?:(?:\w*_)?(?:phone|mobile|tel|telephone|(?:phone|mobile)_?number|national_?(?:id|code)|postal_?code)|\w*[a-z](?:Phone|Mobile|Tel|Telephone|(?:Phone|Mobile)Number|National(?:Id|ID|Code)|PostalCode)|(?:phone|mobile)Number|national(?:Id|ID|Code)|postalCode)$/

/** `کد ملی {patient.nationalId}` in JSX text: a phone number or an ID as the server gives it. */
function digitFieldsInJsx(code: string): { index: number; text: string }[] {
  const text = new RegExp(
    `(?<=[>}])[^<>{}"'\`;=$]*${PERSIAN}[^<>{}"'\`;=$]*\\{\\s*([\\w.?!]+)\\s*\\}`,
    'gu',
  )
  return [...code.matchAll(text)]
    .filter((m) => DIGITS_FIELD.test(m[1]!))
    .map((m) => ({ index: m.index + m[0].lastIndexOf(m[1]!), text: m[1]! }))
}

/** `${…}` that puts a plain number, a phone number or an ID in a Persian template literal. */
function numbersInPersian(
  code: string,
): { index: number; text: string; digits?: boolean }[] {
  const found: { index: number; text: string; digits?: boolean }[] = []
  const persian = new RegExp(PERSIAN, 'u')
  const scan = (from: number, to: number) => {
    for (let i = from; i < to;) {
      if (!opensLiteral(code, i)) {
        i++
        continue
      }
      if (code[i] !== '`') {
        i = literalEnd(code, i, [])
        continue
      }
      const start = i
      const parts: [number, number][] = []
      let text = ''
      for (i++; i < to && code[i] !== '`';) {
        if (code[i] === '\\') i += 2
        else if (code[i] === '$' && code[i + 1] === '{') {
          const end = expressionEnd(code, i + 2, true, [])
          parts.push([i + 2, end])
          i = end + 1
        } else text += code[i++]
      }
      i++
      const shown =
        persian.test(text) &&
        !CONVERTED.test(code.slice(Math.max(0, start - 40), start))
      for (const [open, end] of parts) {
        const expression = code.slice(open, end)
        if (shown && isPlainNumber(code, open, expression))
          found.push({ index: open, text: expression.trim() })
        else if (shown && DIGITS_FIELD.test(expression.trim()))
          found.push({ index: open, text: expression.trim(), digits: true })
        else scan(open, end)
      }
    }
  }
  scan(0, code.length)
  return found
}

/**
 * Where bars are drawn by hand: a `height` in percent, or a share of a maximum, inside a `.map()`.
 * A width may be a progress bar, a `Skeleton` is no chart, and an element with a `top` is an event
 * on a day's calendar.
 */
function handMadeBars(code: string): number[] {
  const found: number[] = []
  let mapEnd = 0
  let reported = false
  for (const m of code.matchAll(/\.map\(|<([A-Za-z][\w.]*)(?=\s)/g)) {
    if (!m[1]) {
      if (m.index < mapEnd) continue
      mapEnd = expressionEnd(code, m.index + m[0].length, true, [])
      reported = false
      continue
    }
    if (m.index > mapEnd || reported || /Skeleton/.test(m[1])) continue
    const tag = code.slice(m.index, openingTagEnd(code, m.index))
    const style = /\sstyle=\{\{/.exec(tag)
    if (
      !style ||
      /animate-pulse/.test(tag) ||
      /[\s{,](?:top|bottom|insetBlockStart)\s*[:,}]/.test(
        tag.slice(style.index),
      )
    )
      continue
    const height = /\b(?:height|blockSize)\s*:\s*/.exec(tag.slice(style.index))
    if (!height) continue
    const from = style.index + height.index + height[0].length
    let value = tag.slice(from, expressionEnd(tag, from, false, []))
    // `height: barHeight`, with `const barHeight = \`${…}%\`` above.
    const name = /^\w+$/.exec(value.trim())?.[0]
    if (name) {
      const declared = [
        ...code
          .slice(0, m.index)
          .matchAll(new RegExp(`\\bconst\\s+${name}\\s*=\\s*`, 'g')),
      ].at(-1)
      if (!declared) continue
      const at = declared.index + declared[0].length
      value = code.slice(at, expressionEnd(code, at, false, []))
    }
    // `100%` alone is a layout; a value in percent comes from the data.
    if (
      /\}%`|\+\s*['"]%['"]/.test(value) ||
      /\/\s*\(?\s*[\w.]*(?:max|peak|highest|largest)/i.test(value)
    ) {
      found.push(m.index)
      reported = true
    }
  }
  return found
}

// UI SDK throws for a part outside its own root. Sheet is Dialog's primitive, so their parts mix.
const OVERLAYS: Record<string, string> = {
  Dialog: 'Dialog',
  Sheet: 'Dialog',
  AlertDialog: 'AlertDialog',
  Drawer: 'Drawer',
  Popover: 'Popover',
  HoverCard: 'HoverCard',
}
const OVERLAY_ROOT =
  /^(Dialog|Sheet|AlertDialog|Drawer|Popover|HoverCard)(?:Content)?$/
const OVERLAY_PART =
  /^(Dialog|Sheet|AlertDialog|Drawer|Popover)(Title|Description|Close|Cancel)$/
const RADIO_ITEM = /^(DropdownMenu|ContextMenu|Menubar)RadioItem$/
const MENU_CONTENT = /^(?:DropdownMenu|ContextMenu|Menubar)(?:Sub)?Content$/

/** The components around the tag at `at`, outermost first; `undefined` when it is in a tag's prop. */
function componentsAround(code: string, at: number): string[] | undefined {
  const around: string[] = []
  for (const m of code
    .slice(0, at)
    .matchAll(/(?<![\w.])<([A-Za-z][\w.]*)(?=[\s>/])/g)) {
    const end = openingTagEnd(code, m.index)
    if (end > at) return undefined
    if (
      /^[A-Z]|\./.test(m[1]!) &&
      code[end - 2] !== '/' &&
      closingTagStart(code, m[1]!, end) > at
    )
      around.push(m[1]!)
  }
  return around
}

/** The names a file imports from `@bonyad/ui/<name>`. */
const uiNames = (code: string) =>
  new Set(
    [
      ...code.matchAll(
        /\bimport\s*\{([^}]*)\}\s*from\s*['"]@bonyad\/ui\/[^'"]+['"]/g,
      ),
    ].flatMap((m) => m[1]!.split(',').map((name) => name.trim())),
  )

/**
 * `<PopoverTrigger render={<Button>Filter</Button>}>Filters</PopoverTrigger>`: both have content, and
 * only the rendered element's is shown.
 */
function hiddenContent(
  code: string,
): { index: number; name: string; inner: string }[] {
  const imported = uiNames(code)
  const found: { index: number; name: string; inner: string }[] = []
  for (const m of code.matchAll(/(?<![\w.])<([A-Z]\w*)(?=\s)/g)) {
    const name = m[1]!
    if (!imported.has(name)) continue
    const end = openingTagEnd(code, m.index)
    const tag = code.slice(m.index, end)
    if (tag.endsWith('/>')) continue
    const render = /\srender=\{\s*\(?\s*(?=<([A-Za-z][\w.]*))/.exec(tag)
    // A `render` of something deeper in the tag belongs to that element.
    if (
      !render ||
      /[<{]/.test(tag.slice(1, render.index).replace(/\{[^{}]*\}/g, ''))
    )
      continue
    const innerStart = m.index + render.index + render[0].length
    const innerEnd = openingTagEnd(code, innerStart)
    if (code.slice(innerStart, innerEnd).endsWith('/>')) continue
    const inner = render[1]!
    const hasContent = (from: number, tagName: string) =>
      code
        .slice(from, closingTagStart(code, tagName, from))
        .replace(/\{\s*\}/g, '')
        .trim() !== ''
    if (hasContent(innerEnd, inner) && hasContent(end, name))
      found.push({ index: m.index, name, inner })
  }
  return found
}

/** Parts of `@bonyad/ui` that crash the page: in the JSX of another overlay, or without their group. */
function misplacedParts(
  code: string,
): { index: number; message: string; fix: string }[] {
  const imported = uiNames(code)
  const found: { index: number; message: string; fix: string }[] = []
  for (const m of code.matchAll(/(?<![\w.])<([A-Z]\w*)(?=[\s/>])/g)) {
    const name = m[1]!
    if (!imported.has(name)) continue
    const part = OVERLAY_PART.exec(name)
    const menu = RADIO_ITEM.exec(name)?.[1]
    if (!part && !menu) continue
    const around = componentsAround(code, m.index)
    if (!around) continue
    const isWrong = (parent: string) =>
      imported.has(parent) && (part ? OVERLAY_ROOT : MENU_CONTENT).test(parent)
    const nearest = around.findLastIndex(isWrong)
    if (nearest === -1) continue
    // A component of the app's own may bring the right parent.
    if (
      around
        .slice(nearest + 1)
        .some(
          (parent) =>
            !imported.has(parent) &&
            !/^(?:React\.)?Fragment$|^(?:Form|ModalHotkeysScope)$|\.AppForm$/.test(
              parent,
            ),
        )
    )
      continue
    if (menu) {
      if (around.some((parent) => parent.endsWith('RadioGroup'))) continue
      found.push({
        index: m.index,
        message: `<${name}> is outside <${menu}RadioGroup>, so the page crashes when the menu opens.`,
        fix: `Put <${menu}RadioGroup value={…} onValueChange={…}> around the <${name}>s.`,
      })
      continue
    }
    const family = OVERLAYS[part![1]!]
    if (
      around.some(
        (parent) => OVERLAYS[OVERLAY_ROOT.exec(parent)?.[1] ?? ''] === family,
      )
    )
      continue
    const root = OVERLAY_ROOT.exec(around[nearest]!)![1]!
    // A popover in a dialog may close the dialog.
    const closes = part![2] === 'Close' || part![2] === 'Cancel'
    if (closes && /^(?:Popover|HoverCard)$/.test(root)) continue
    const right = closes
      ? root === 'AlertDialog'
        ? 'AlertDialogCancel'
        : `${root}Close`
      : `${root}${part![2]}`
    found.push({
      index: m.index,
      message: `<${name}> is inside <${root}>, so the page crashes when it opens.`,
      fix:
        root === 'HoverCard'
          ? 'A hover card has no such part: write a plain <p>, or use Popover.'
          : `Use <${right}> from '@bonyad/ui/${root === 'AlertDialog' ? 'alert-dialog' : root.toLowerCase()}'.`,
    })
  }
  return found
}

const isCode = (file: string) => /\.[cm]?[jt]sx?$/.test(file)

// Where class names live: `className=` / `class=` (and props, keys or variables named `…ClassName`,
// `…Class`, `…Classes`), and the class helpers' arguments.
const CLASS_NAME =
  /(?<![\w$-])[\w$]*[cC]lass(?:Name)?(?:s|es)?\s*(?:=(?![=>])|:)\s*/g
const CLASS_CALL =
  /(?<![\w$.])(?:tv|cn|cx|clsx|cva|twMerge|twJoin|classNames|classnames)\s*\(/g
// A line break inside a value continues it when the next line starts with an operator.
const CONTINUES = /^\s*(?:[?:+.]|&&|\|\||\?\?)/

// A quote right after a letter is an apostrophe in JSX text (`Don't`), not a string.
const opensLiteral = (code: string, i: number) =>
  code[i] === '`' ||
  ((code[i] === '"' || code[i] === "'") && !/[\w$]/.test(code[i - 1] ?? ''))

/** End (exclusive) of the string or template literal at `i`; its text goes to `out`. */
function literalEnd(
  code: string,
  i: number,
  out: [number, number][],
  multiline = false,
): number {
  const quote = code[i]
  let j = i + 1
  let from = j
  while (j < code.length) {
    const c = code[j]
    if (c === '\\') j += 2
    else if (c === quote) break
    else if (quote === '`' && c === '$' && code[j + 1] === '{') {
      out.push([from, j])
      j = expressionEnd(code, j + 2, true, out) + 1
      from = j
    } else if (c === '\n' && quote !== '`' && !multiline) break
    else j++
  }
  out.push([from, Math.min(j, code.length)])
  return j + 1
}

/**
 * Where the expression from `i` stops: its unmatched closing bracket or, unless `nested`, a
 * top-level `,`, `;` or line end. Its string literals go to `out`.
 */
function expressionEnd(
  code: string,
  i: number,
  nested: boolean,
  out: [number, number][],
): number {
  let depth = 0
  let j = i
  while (j < code.length) {
    const c = code[j]!
    if (opensLiteral(code, j)) {
      j = literalEnd(code, j, out)
      continue
    }
    if (c === '(' || c === '[' || c === '{') depth++
    else if (c === ')' || c === ']' || c === '}') {
      if (depth === 0) return j
      depth--
    } else if (!nested && depth === 0) {
      if (c === ',' || c === ';') return j
      if (c === '\n' && !CONTINUES.test(code.slice(j + 1, j + 80))) return j
    }
    j++
  }
  return j
}

/** The ranges of string literals (template literals: each static part) and of JSX text. */
function visibleTexts(code: string): [number, number][] {
  const ranges: [number, number][] = []
  for (let i = 0; i < code.length;)
    i = opensLiteral(code, i) ? literalEnd(code, i, ranges) : i + 1
  const inLiteral = (index: number) =>
    ranges.some(([from, to]) => index >= from && index < to)
  const jsx = [...code.matchAll(/(?<=[>}])[^<>{}"'`]+(?=[<{])/g)]
    .filter((m) => !inLiteral(m.index))
    .map((m): [number, number] => [m.index, m.index + m[0].length])
  return [...ranges, ...jsx]
}

/**
 * `code` with everything blanked but the text of string literals in a styling context
 * (`className`, `class`, `tv(…)`, `cn(…)`…), so prose, labels, messages and URLs never report
 * as classes. Offsets and line numbers stay put.
 */
export function classText(code: string): string {
  // `className="…"` inside a string (a code sample) is text, not a styling context.
  const literals: [number, number][] = []
  for (let i = 0; i < code.length;)
    i = opensLiteral(code, i) ? literalEnd(code, i, literals) : i + 1
  const inLiteral = (index: number) =>
    literals.some(([from, to]) => index >= from && index < to)
  const ranges: [number, number][] = []
  for (const m of code.matchAll(CLASS_NAME)) {
    if (inLiteral(m.index)) continue
    const start = m.index + m[0].length
    const c = code[start]
    if (c === '"' || c === "'")
      // A JSX attribute string may span lines.
      literalEnd(code, start, ranges, m[0].includes('='))
    else if (c === '`') literalEnd(code, start, ranges)
    else if (c === '{') expressionEnd(code, start + 1, true, ranges)
    else expressionEnd(code, start, false, ranges)
  }
  for (const m of code.matchAll(CLASS_CALL))
    if (!inLiteral(m.index))
      expressionEnd(code, m.index + m[0].length, true, ranges)
  const out = code.replace(/[^\n]/g, ' ').split('')
  for (const [from, to] of ranges)
    for (let i = from; i < to; i++) out[i] = code[i]!
  return out.join('')
}

/**
 * Bonyad's source rules for one file: `@bonyad/ui` imports, UI SDK's `render` prop, Tabler
 * icons, `tailwind-variants` helpers, logical (RTL/LTR) classes and theme colours. Comments
 * never report, and physical classes report only in a styling context (`className`, `class`,
 * `tv(…)`, `cn(…)`…), never in copy or other strings; every issue has its line and a fix.
 *
 * @example
 * lintUiSource('src/App.tsx', source, { validComponents: new Set(['button']) })
 */
export function lintUiSource(
  file: string,
  source: string,
  options: UiLintOptions = {},
): UiLintIssue[] {
  if (!isCode(file)) return []
  const code = stripComments(source)
  const issues: UiLintIssue[] = []
  const style: UiLintIssue['level'] = options.strictColours ? 'error' : 'warn'
  const add = (
    level: UiLintIssue['level'],
    check: string,
    index: number,
    message: string,
    fix?: string,
  ) =>
    issues.push({
      level,
      check,
      file,
      line: lineAt(code, index),
      message,
      ...(fix ? { fix } : {}),
    })

  let importsUi = false
  for (const m of code.matchAll(UI_IMPORT)) {
    importsUi = true
    const spec = m[2]!
    const index = m.index + m[0].indexOf(spec)
    if (spec === '@bonyad/ui') {
      add(
        'error',
        'imports',
        index,
        "@bonyad/ui has no root export: import components one by one: '@bonyad/ui/<name>'.",
        "Import each component from its subpath, e.g. import { Button } from '@bonyad/ui/button'.",
      )
      continue
    }
    const subpath = spec.slice('@bonyad/ui/'.length)
    if (/^(?:src|dist)(?:\/|$)/.test(subpath)) {
      add(
        'error',
        'imports',
        index,
        `'${spec}' reaches into the package's ${subpath.split('/')[0]} files.`,
        "Import the public subpath instead: '@bonyad/ui/<name>'.",
      )
      continue
    }
    const valid = options.validComponents
    if (
      valid &&
      !valid.has(subpath) &&
      !UI_EXTRA_SUBPATHS.includes(subpath) &&
      !WILDCARD_SUBPATH.test(subpath)
    ) {
      const closest = closestSubpath(subpath, [...valid, ...UI_EXTRA_SUBPATHS])
      add(
        'error',
        'imports',
        index,
        `'${spec}' is not an @bonyad/ui export.`,
        closest
          ? `Did you mean @bonyad/ui/${closest}?`
          : 'Find the component with ui_find_component and import @bonyad/ui/<name>.',
      )
    }
  }

  if (importsUi && /\.[jt]sx$/.test(file))
    for (const m of code.matchAll(AS_CHILD))
      add(
        'error',
        'as-child',
        m.index,
        'asChild is a Radix prop; @bonyad/ui components are built on UI SDK.',
        '@bonyad/ui uses UI SDK, not Radix: replace asChild with the render prop, e.g. render={<Link ... />}',
      )

  for (const m of code.matchAll(LUCIDE_IMPORT))
    add(
      'error',
      'icons',
      m.index,
      "lucide-react: Bonyad's icons are Tabler.",
      'Replace with @tabler/icons-react',
    )

  if (options.isCopiedUi) return issues

  for (const m of code.matchAll(CLASS_UTILS_IMPORT))
    add(
      'warn',
      'class-utils',
      m.index,
      `'${m[1]}': Bonyad's class helpers are cn and tv from tailwind-variants.`,
      "Import cn / tv from 'tailwind-variants'",
    )

  for (const [from, to] of options.persianDigits ? visibleTexts(code) : []) {
    if (CONVERTED.test(code.slice(Math.max(0, from - 40), from - 1))) continue
    for (const m of code.slice(from, to).matchAll(LATIN_NUMBER)) {
      const number = (m[1] ?? m[2])!
      add(
        'warn',
        'digits',
        from + m.index + m[0].lastIndexOf(number),
        `Latin digits in Persian text: '${number}'.`,
        "Write Persian digits, or format the value: formatNumber(…) for numbers, formatDigits(…) / toPersianDigits(…) for times and codes, from useLocale() or '@bonyad/ui/lib/persian'.",
      )
    }
  }

  if (options.persianDigits)
    for (const { index, text, digits } of [
      ...numbersInPersian(code),
      ...(/\.[jt]sx$/.test(file)
        ? digitFieldsInJsx(code).map((hit) => ({ ...hit, digits: true }))
        : []),
    ])
      if (digits)
        add(
          'warn',
          'digits',
          index,
          `Latin digits in Persian text: ${text} is shown as the server gives it.`,
          `Write formatDigits(${text}), from useLocale(), or toPersianDigits(${text}) from '@bonyad/ui/lib/persian' outside a component.`,
        )
      else
        add(
          'warn',
          'digits',
          index,
          `Latin digits in Persian text: \${${text}} is a plain number.`,
          `Write \${formatNumber(${/^String\(/.test(text) ? text.slice(7, -1) : text})}: from useLocale(), or '@bonyad/ui/lib/persian' outside a component (toPersianDigits for a code or a year).`,
        )

  if (/\.[jt]sx$/.test(file))
    for (const index of handMadeBars(code))
      add(
        'warn',
        'chart',
        index,
        'Hand-made bar chart (heights from the data): bars with a height in % stay empty when a parent has no fixed height, and it has no axis, tooltip or text for a screen reader.',
        "Use Chart, defineChart and barY from '@bonyad/ui/chart': ui_get_component({ name: \"chart\" }) has a bar chart to copy. For one value's progress use Progress or Meter.",
      )

  if (importsUi && /\.[jt]sx$/.test(file))
    for (const { index, message, fix } of misplacedParts(code))
      add('error', 'parts', index, message, fix)

  if (importsUi && /\.[jt]sx$/.test(file))
    for (const { index, name, inner } of hiddenContent(code))
      add(
        'error',
        'parts',
        index,
        `<${name}> and the <${inner}> in its render both have content: only the <${inner}>'s is shown.`,
        `Keep the content in one place: <${name} render={<${inner} … />}>…</${name}>.`,
      )

  if (importsUi && /\.[jt]sx$/.test(file))
    for (const index of mutedCardTitles(code))
      add(
        'warn',
        'theme',
        index,
        'CardTitle is inside a text-muted-foreground element, so the title is grey, unlike other cards.',
        'Put the muted colour on the icon or the description only, e.g. <CardTitle className="flex items-center gap-2"><IconPackage className="size-4 text-muted-foreground" />…</CardTitle>.',
      )

  if (importsUi && /\.[jt]sx$/.test(file))
    for (const index of namelessButtons(code))
      add(
        'warn',
        'a11y',
        index,
        'Icon-only button without a name, at least on a phone: a screen reader only says "button".',
        'Say what it does: aria-label="Close" on the button (in the app\'s language), or <span className="sr-only">Close</span> beside the icon. Text under `hidden` or `max-sm:hidden` is no name on a phone. A Tooltip names a button that has no text at all.',
      )

  // Only real class names: `ml-2` in copy, a label or a URL is not a class.
  const classes = classText(code)
  for (const m of classes.matchAll(
    /(?<![\w-])bg-(warning|success|info|destructive)\/[3-9]\d(?=[!\s]|$)/g,
  ))
    add(
      'warn',
      'status-tint',
      m.index,
      `'${m[0]}' can obscure status text.`,
      `Use tone-${m[1]} bg-tone-soft/16 text-tone-text for a subtle status background.`,
    )

  if (code.includes('DataTable') && /\.[jt]sx$/.test(file)) {
    const tables = new Set<number>()
    for (const tag of code.matchAll(/<([A-Za-z][\w.]*)(?=[\s>])/g)) {
      const end = openingTagEnd(code, tag.index)
      if (code[end - 2] === '/') continue
      if (
        tag[1] !== 'Card' &&
        !/(?:^|\s)bg-card(?=\s|$)/.test(classes.slice(tag.index, end))
      )
        continue
      const close = closingTagStart(code, tag[1]!, end)
      for (const table of code
        .slice(end, close)
        .matchAll(/<(?:\w+\.)?DataTable(?=[\s/>])/g))
        tables.add(end + table.index)
    }
    for (const index of tables)
      add(
        'warn',
        'table-card',
        index,
        'DataTable renders its own card.',
        'Remove the surrounding Card or bg-card wrapper. Keep AppTable.',
      )
  }
  for (const m of classes.matchAll(PHYSICAL_CLASS)) {
    const hint = logicalHint(m[0])
    add(
      style,
      'rtl',
      m.index,
      `physical class '${m[0]}'; RTL and LTR: use the logical one${hint ? ` (${hint}-…)` : ''}.`,
      hint
        ? `Use ${logicalClass(m[0])} (logical classes: ms-, me-, ps-, pe-, start-, end-, text-start, text-end).`
        : 'Use logical classes: ms-, me-, ps-, pe-, start-, end-, text-start, text-end.',
    )
  }

  for (const m of [
    ...code.matchAll(HEX),
    ...code.matchAll(COLOUR_FUNCTION),
  ].sort((a, b) => a.index - b.index))
    add(
      style,
      'theme',
      m.index,
      `hard-coded colour '${m[0]}'; use theme tokens (bg-primary, text-muted-foreground, border, bg-card…) so both themes read well.`,
      'Use a theme token (primary, secondary, muted, accent, success, warning, info, destructive, border, card) or var(--chart-N) for charts.',
    )
  for (const m of code.matchAll(PALETTE_CLASS))
    add(
      style,
      'theme',
      m.index,
      `palette colour '${m[0]}'; brand colours live only in theme.css: use primary, secondary, muted, success, warning, info or destructive tokens.`,
      'Replace with a theme token, e.g. bg-primary, text-muted-foreground, text-success (green), text-warning (orange), text-info (sky blue), text-destructive (red).',
    )
  for (const m of code.matchAll(STATUS_TOKEN))
    add(
      style,
      'theme',
      m.index,
      `'${m[0]}' is not a token; the status colours are success, warning, info and destructive.`,
      'Use success, warning, info or destructive (text-destructive, bg-success/10), or <Badge variant="secondary" color="success"> for a status.',
    )

  return issues.sort((a, b) => a.line - b.line)
}
