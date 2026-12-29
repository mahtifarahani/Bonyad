// `ravand check`: the app-structure rules of the Ravand guidelines, run on an app's `src/`.
import { existsSync } from 'node:fs'
import { isAbsolute, join, posix, relative } from 'node:path'

import { readText, sourceFiles } from './files.js'
import { closing, rawFilters } from './filter-options.js'
import { clientAddsNothing, mockPaths, unansweredPath } from './mock-paths.js'
import { singular } from './names.js'
import { unknownRavandExports } from './package-exports.js'
import { mswInit, packageManager } from './package-manager.js'
import {
  conditionalRequiredFields,
  missingTabIndex,
  utcDayCalls,
} from './static-checks.js'
import {
  badgeColors,
  barsFromZero,
  cardTitles,
  dialogDuplicateCancel,
  donutNumbers,
  duplicateChartColors,
  fieldRows,
  formCards,
  formFooters,
  longMenuTitles,
  menuEntries,
  namedBadgeColors,
  persianMonthGrouping,
  phoneCards,
  recordTitles,
  rialTexts,
  sidebarGrids,
  statusColors,
  wideTables,
  type VisualHit,
} from './visual-checks.js'
import { partsOutside, wrappedTables } from './wrappers.js'

export const RAVAND_MODULES = [
  'app',
  'router',
  'table',
  'form',
  'layouts',
  'dialog',
] as const

export type RuleId =
  | 'package-subpath'
  | 'module-import'
  | 'module-folder'
  | 'route-file'
  | 'flat-route'
  | 'page-name'
  | 'component-file'
  | 'http-client'
  | 'icons'
  | 'class-utils'
  | 'as-child'
  | 'ravand-form'
  | 'mutation-toast'
  | 'escape-reason'
  | 'keyboard-listener'
  | 'column-label'
  | 'actions-column'
  | 'money-currency'
  | 'create-button'
  | 'mock-worker'
  | 'vendor-split'
  | 'panel-strings'
  | 'enum-labels'
  | 'filter-options'
  | 'package-export'
  | 'error-message'
  | 'wrapper'
  | 'cell-digits'
  | 'mock-path'
  | 'blank-page'
  | 'tab-index'
  | 'utc-day'
  | 'conditional-required'
  | 'status-color'
  | 'chart-numbers'
  | 'bar-zero'
  | 'record-title'
  | 'card-title'
  | 'money-unit'
  | 'phone-cards'
  | 'short-title'
  | 'dialog-cancel'
  | 'duplicate-chart-color'
  | 'status-tint'
  | 'table-card'
  | 'wide-table'
  | 'form-card'
  | 'form-footer'
  | 'field-row'
  | 'persian-month-group'
  | 'sidebar-grid'

export const RULES: Record<RuleId, string> = {
  'field-row':
    'Fields side by side are aligned at the top (FieldRow from @bonyad/ravand/form, or items-start), so an error under one moves no other.',
  'form-footer':
    'Every page form looks the same: one card, sections as FieldSet, and FormActions last in it as the footer.',
  'form-card':
    'A form on a page is in a Card: the page (or the edit tab) wraps it, and the form itself stays without one so it also fits a FormDialog.',
  'package-subpath':
    'Packages are imported by subpath: @bonyad/ravand/<app|router|table|form|layouts|dialog>, @bonyad/ui/<name>.',
  'module-import':
    'Across modules (and from shared components/hooks/utils) import with @/…; inside a feature module use relative paths.',
  'module-folder':
    'Every feature and nested sub-module under modules/ is a PascalCase folder (modules/<Feature>/modules/<Sub>/).',
  'route-file':
    'Route files hold only route options: export Route, no hooks, no components, no fetching.',
  'flat-route':
    'Keep nested route files in folders (e.g. routes/(app)/orders/new.tsx) instead of flat dotted files without a sibling layout.',
  'page-name':
    'Main pages live in modules/<Feature>/Page.tsx (exporting <Feature>Page); child pages live in recursive sub-modules modules/<Feature>/modules/<Sub>/Page.tsx (exporting <Feature><Sub>Page, singular allowed).',
  'component-file':
    'Every component lives in components/<Name>/<Name>.tsx with an index.ts barrel export (outside copied components/ui).',
  'http-client':
    'Only modules/<Feature>/api.ts, modules/API/ and session/auth modules in modules/Auth/ or modules/Panel/ call the HTTP client (or fetch).',
  icons: 'Icons come from @tabler/icons-react.',
  'class-utils':
    'cn and tv come from tailwind-variants (no cva, clsx, tailwind-merge or @/lib/utils) outside copied components/ui.',
  'as-child': '@bonyad/ui uses UI SDK (render prop), not Radix asChild.',
  'ravand-form':
    'Use useAppForm from @bonyad/ravand/form instead of useForm from @tanstack/react-form.',
  'mutation-toast':
    'Declare meta.successMessage / meta.errorMessage on mutationOptions instead of manual toast calls in api.ts.',
  'escape-reason': '`// ravand-escape:` needs a reason.',
  'keyboard-listener':
    'Keyboard shortcuts use useHotkey from @tanstack/react-hotkeys, not keydown / keyup listeners.',
  'column-label':
    'Use a plain string header (DataTable renders DataTableColumnHeader automatically for fields in tableSearch.sort), or set meta: { label } when rendering DataTableColumnHeader in a header function.',
  'actions-column':
    "Use actionsColumn() from @bonyad/ravand/table instead of a hand-made col.display({ id: 'actions', … }) so every table shares the same header, alignment and row actions.",
  'money-currency':
    'Set currency (ISO 4217, e.g. currency="USD") on <RavandProvider> when using MoneyCell or formatMoney in a non-Persian panel; otherwise amounts render as bare numbers.',
  'create-button':
    'The "new" button of a list (table, cards, tree or calendar) is <CreateButton> from @bonyad/ravand/layouts, so C presses it and the key shows on it.',
  'mock-worker':
    'A panel with MSW mocks has public/mockServiceWorker.js (msw init public --save); without it the panel cannot start.',
  'vendor-split':
    'Never split node_modules into chunks by size (maxSize): the parts load in the wrong order and the built page is blank.',
  'panel-strings':
    "A panel in a language other than English or Persian passes its own strings and uiStrings to <RavandProvider>: the packages' texts are English there.",
  'enum-labels':
    'z.enum() takes the list of values, never the value → label record: with the record, the labels become the values and the type is only string.',
  'filter-options':
    'A z.enum() filter the user sees has options (value → label) in its .meta(): without them the filter bar shows the raw values.',
  wrapper:
    'The parts of a table are inside its <table.AppTable>, and form.SubmitButton is inside <Form> or <form.AppForm>: outside them the page crashes in the browser, which no type or build shows.',
  'cell-digits':
    'In a Persian panel a phone number or a national ID is in Persian digits: <cell.LtrCell digits /> in a table, formatDigits(value) elsewhere.',
  'mock-path':
    'The paths api.ts requests are the ones the mock handlers answer, with the same prefix.',
  'blank-page':
    'A page never returns null while its data loads or after an error: it uses useSuspenseQuery, and the router shows PendingPage and ErrorPage.',
  'package-export':
    'Only names a subpath of @bonyad/ravand really exports are imported from it.',
  'error-message':
    "errors.toMessage shows an API error's own message only; anything else (a lost connection) gets the panel's own text.",
  'tab-index':
    'A tab layout route needs an index.tsx (or a beforeLoad redirect), otherwise opening the parent URL leaves the area below the tabs blank.',
  'utc-day':
    'Do not build a local calendar day with toISOString().slice(0, 10): it returns the UTC day, which is yesterday after midnight in positive timezones.',
  'conditional-required':
    'A required form schema field rendered only under a condition blocks saving silently when hidden: make it optional in the schema and check it in superRefine when active.',
  'status-color':
    'A status has one colour everywhere: a chart takes the --chart-N shade of its badge colour (success 2, warning 3, info 1, destructive 5).',
  'chart-numbers':
    'A donut shows its numbers without a hover: count and percent per row in its legend, and a unit beside the total.',
  'bar-zero': 'The axis of a bar chart starts at zero.',
  'record-title':
    "The breadcrumb of a record's page is the list, then the record's own name: a titled section route, and head on the record's route.",
  'card-title':
    "On a phone, a row's card is titled by the name people say, not by its code.",
  'money-unit':
    'A Persian panel shows money in toman; a text that says rial beside it is ten times off.',
  'phone-cards':
    'Number cards are one per row on a phone, so a long amount is never cut.',
  'short-title':
    "A menu title that is too long for the phone's bottom bar has a shortTitle.",
  'dialog-cancel':
    'FormDialog already renders its own Cancel button: forms inside FormDialog must not pass onCancel or render a second Cancel button.',
  'duplicate-chart-color':
    'Every status in a donut or chart map needs a distinct colour token so two statuses do not look identical.',
  'table-card':
    'DataTable renders its own card. Omit the surrounding Card or bg-card wrapper.',
  'status-tint': 'Use tone-soft for subtle status backgrounds.',
  'wide-table':
    'Tables with more than 6 data columns should hide low-priority columns by default via columnVisibility or meta.hideBelow so 1440px screens do not clip behind sticky actions.',
  'persian-month-group':
    'In Persian (fa-IR) panels, group monthly charts and aggregations by Jalali year-month (Intl.DateTimeFormat("en-u-ca-persian", ...)), not Gregorian .slice(0, 7) or .getMonth().',
  'sidebar-grid':
    'At 1024px the sidebar leaves ~768px of content width: use sm:grid-cols-2 xl:grid-cols-4 for KPI rows and xl:grid-cols-2 for dense dashboard/summary cards instead of lg:grid-cols-4 or lg:grid-cols-2.',
}

export interface Problem {
  rule: RuleId
  file: string
  line: number
  message: string
  fix?: string
  recipe?: string
}

export interface Escape {
  file: string
  line: number
  reason: string
}

export interface CheckResult {
  root: string
  files: number
  problems: Problem[]
  /** Code that works but is written the older way: no problem, and `ravand check` still passes. */
  suggestions: Problem[]
  escapes: Escape[]
}

interface ImportStatement {
  specifier: string
  line: number
  typeOnly: boolean
  names: string[]
}

function imports(text: string): ImportStatement[] {
  const out: ImportStatement[] = []
  const pattern =
    /^(?:import|export)\s+(type\s+)?(?:([\s\S]*?)\s+from\s+)?['"]([^'"]+)['"]/gm
  for (const match of text.matchAll(pattern)) {
    const clause = match[2] ?? ''
    if (match[0].startsWith('export') && !clause) continue
    const names = [...clause.replace(/[{}]/g, ',').split(',')]
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => part.replace(/^type\s+/, '(type)').split(/\s+as\s+/)[0])
    out.push({
      specifier: match[3],
      line: text.slice(0, match.index).split('\n').length,
      typeOnly:
        Boolean(match[1]) ||
        (names.length > 0 && names.every((name) => name.startsWith('(type)'))),
      names: names.filter((name) => !name.startsWith('(type)')),
    })
  }
  return out
}

const lineOf = (text: string, index: number) =>
  text.slice(0, index).split('\n').length

const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/

interface ModulePath {
  /** Top-level feature module name (e.g. 'Orders'). */
  top: string
  /** Full recursive chain of module names (e.g. ['Orders', 'Detail', 'Edit']). */
  chain: string[]
  /** Deepest enclosing module directory (e.g. 'modules/Orders/modules/Detail/modules/Edit'). */
  dir: string
  /** Path of the file inside `dir` (e.g. 'Page.tsx' or 'components/OrderForm/OrderForm.tsx'). */
  rest: string
  /** True when the file sits directly inside a `modules/` folder without a module subfolder. */
  looseInModules: boolean
}

function parseModulePath(file: string): ModulePath | null {
  if (!file.startsWith('modules/')) return null
  const segments = file.split('/')
  if (segments.length < 3) {
    return {
      top: '',
      chain: [],
      dir: 'modules',
      rest: segments.slice(1).join('/'),
      looseInModules: true,
    }
  }
  const chain: string[] = [segments[1]]
  let i = 2
  while (segments[i] === 'modules') {
    if (i + 1 === segments.length - 1) {
      return {
        top: chain[0],
        chain,
        dir: segments.slice(0, i + 1).join('/'),
        rest: segments[i + 1],
        looseInModules: true,
      }
    }
    chain.push(segments[i + 1])
    i += 2
  }
  return {
    top: chain[0],
    chain,
    dir: segments.slice(0, i).join('/'),
    rest: segments.slice(i).join('/'),
    looseInModules: false,
  }
}

/** Target path for a misplaced `*Page` export inside a module directory. */
function targetPagePath(mod: ModulePath, exportName: string): string {
  const prefixes = [mod.top, singular(mod.top)].sort(
    (a, b) => b.length - a.length,
  )
  for (const prefix of prefixes) {
    if (exportName.startsWith(prefix)) {
      const rest = exportName.slice(prefix.length)
      if (rest === 'Page' || rest === 'ListPage') return `${mod.dir}/Page.tsx`
      const role = /^([A-Z]\w*)Page$/.exec(rest)?.[1]
      if (role) return `${mod.dir}/modules/${role}/Page.tsx`
    }
  }
  return `${mod.dir}/Page.tsx`
}

/** `modules/Orders/...` → `Orders`. */
const moduleOf = (file: string) => /^modules\/([^/]+)\//.exec(file)?.[1]

/**
 * Replaces JS/TS line and block comments with spaces while preserving newlines,
 * so regex scans keep accurate line numbers and ignore commented-out code.
 */
export function stripComments(text: string): string {
  const out: string[] = []
  let i = 0
  const n = text.length
  while (i < n) {
    const ch = text[i]
    const next = text[i + 1]
    const escapedSlash = i > 0 && text[i - 1] === '\\'

    // Line comment
    if (ch === '/' && next === '/' && !escapedSlash) {
      out.push('  ')
      i += 2
      while (i < n && text[i] !== '\n') {
        out.push(' ')
        i++
      }
      continue
    }

    // Block comment
    if (ch === '/' && next === '*' && !escapedSlash) {
      out.push('  ')
      i += 2
      while (i < n && !(text[i] === '*' && text[i + 1] === '/')) {
        out.push(text[i] === '\n' ? '\n' : ' ')
        i++
      }
      if (i < n) {
        out.push('  ')
        i += 2
      }
      continue
    }

    // String and template literals (single/double quotes stop at unescaped newlines so JSX apostrophes don't swallow lines)
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch
      out.push(ch)
      i++
      while (i < n) {
        const c = text[i]
        out.push(c)
        i++
        if (c === '\\' && i < n) {
          out.push(text[i])
          i++
        } else if (c === quote || (quote !== '`' && c === '\n')) {
          break
        }
      }
      continue
    }

    out.push(ch)
    i++
  }
  return out.join('')
}

function normalizeFilter(srcDir: string, entry: string): string {
  const raw = isAbsolute(entry) ? relative(srcDir, entry) : entry
  let normalized = raw
    .replace(/\\/g, '/')
    .replace(/^(?:\.\/)+/, '')
    .replace(/\/+$/, '')
  if (normalized.startsWith('src/')) {
    normalized = normalized.slice(4)
  }
  return normalized
}

/** The attributes of the JSX tag opened at `start`, whatever `>` its `{…}` values hold. */
function tagAttributes(text: string, start: number): string {
  let depth = 0
  let i = start
  for (; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}') depth--
    else if (text[i] === '>' && depth === 0) break
  }
  return text.slice(start, i)
}

/**
 * Where a list page has a create button that isn't a `CreateButton`, if it has one: a plus icon, a
 * link to `…/new` or a `showModal(Create…)` in the page's `actions`; a button with a plus anywhere on a page with a table.
 */
function plainCreateButton(text: string): number | undefined {
  if (/<CreateButton\b/.test(text)) return undefined
  // Made by hand, with its key shown.
  if (
    /\buseHotkeys?\([\s\S]{0,40}(?:ravandHotkeys\.create|['"]C['"])/.test(
      text,
    ) &&
    /<HotkeyKbd\b/.test(text)
  )
    return undefined
  for (const { index } of text.matchAll(/\sactions=\{/g)) {
    const body = braces(text, text.indexOf('{', index))
    const hit =
      /<Icon\w*Plus\b|\bto=['"][^'"]*\/new['"]|\bshowModal\(\s*(?:Create|New|Add)[A-Z]/.exec(
        body,
      )
    if (hit) return text.indexOf('{', index) + hit.index
  }
  if (!/<(?:\w+\.)?DataTable\b/.test(text)) return undefined
  return /<(?:Button|Link)\b(?:[^<>]|=>)*>\s*<Icon\w*Plus\b/.exec(text)?.index
}

/** The `{…}` that opens at `open`, with nested ones. */
function braces(text: string, open: number): string {
  let depth = 0
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}' && --depth === 0) return text.slice(open, i + 1)
  }
  return text.slice(open)
}

/** Finds `RavandProvider` in `srcDir` and reports the file when a non-Persian panel has no `currency` or `strings`. */
function findProviderMissingCurrency(
  srcDir: string,
  all: string[],
): string | undefined {
  let missingIn: string | undefined
  for (const file of all) {
    if (!file.endsWith('.tsx')) continue
    const stripped = stripComments(readText(join(srcDir, file)))
    for (const match of stripped.matchAll(/<RavandProvider\b/g)) {
      const attrs = tagAttributes(stripped, match.index)
      if (/\b(?:currency|strings)\s*=/.test(attrs)) return undefined
      // Spread props or a locale from a variable: unknown, so say nothing.
      if (/\{\s*\.\.\./.test(attrs)) return undefined
      if (/\blocale\s*=\s*\{/.test(attrs)) return undefined
      if (/\blocale\s*=\s*['"`]fa\b/i.test(attrs)) return undefined
      missingIn ??= file
    }
  }
  return missingIn
}

/** Positions of 1-argument `formatMoney(value)` calls (no `unit` / options second argument). */
function singleArgFormatMoneyCalls(text: string): number[] {
  const hits: number[] = []
  for (const match of text.matchAll(/(?<![\w.])formatMoney\s*\(/g)) {
    const before = text.slice(Math.max(0, match.index - 20), match.index)
    if (/(?:function\s+|:\s*)$/.test(before)) continue
    let depth = 1
    let hasComma = false
    let i = match.index + match[0].length
    while (i < text.length && depth > 0) {
      const ch = text[i]
      if (ch === '(' || ch === '[' || ch === '{') depth++
      else if (ch === ')' || ch === ']' || ch === '}') depth--
      else if (ch === ',' && depth === 1) hasComma = true
      i++
    }
    if (depth === 0 && !hasComma) hits.push(match.index)
  }
  return hits
}

/** Every `<RavandProvider …>` of the app: its file, line and attributes. */
function providers(srcDir: string, all: string[]) {
  return all
    .filter((file) => file.endsWith('.tsx'))
    .flatMap((file) => {
      const text = readText(join(srcDir, file))
      if (!text.includes('<RavandProvider')) return []
      const stripped = stripComments(text)
      return [...stripped.matchAll(/<RavandProvider\b/g)].map(({ index }) => ({
        file,
        line: lineOf(stripped, index),
        attrs: tagAttributes(stripped, index),
      }))
    })
}

/**
 * The panel's locale: `<RavandProvider locale="…">`, or `<html lang>` when it comes from a variable.
 * `undefined` without a provider.
 *
 * @example
 * panelLocale('/app/src') // 'fa-IR'
 */
export function panelLocale(srcDir: string): string | undefined {
  if (!existsSync(srcDir)) return undefined
  const [provider] = providers(srcDir, sourceFiles(srcDir))
  if (!provider) return undefined
  const literal = /\blocale\s*=\s*\{?\s*['"`]([\w-]+)['"`]/.exec(provider.attrs)
  if (literal) return literal[1]
  if (!/\blocale\s*=|\{\s*\.\.\./.test(provider.attrs)) return 'en-US'
  const html = join(srcDir, '../index.html')
  return existsSync(html)
    ? /<html[^>]*\slang=["']([\w-]+)["']/.exec(readText(html))?.[1]
    : undefined
}

/** `if (!order.data) return null` in a page component that says nothing else about loading or errors. */
function blankPages(text: string): { query: string; index: number }[] {
  const pages = [
    ...text.matchAll(/^export\s+(?:function|const)\s+[A-Z]\w*Page\b/gm),
  ]
  return pages.flatMap(({ index: start }) => {
    // The component ends at the first line that closes it.
    const end = text.indexOf('\n}', start)
    const body = text.slice(start, end === -1 ? undefined : end)
    const hit = /\n  if \(!(\w+)(\.data)?\)\s*(?:\{\s*)?return null\b/.exec(
      body,
    )
    if (!hit) return []
    const name = hit[1]!
    const before = body.slice(0, hit.index)
    const query = new RegExp(
      hit[2]
        ? `\\bconst ${name} = useQuery\\(`
        : `\\bconst \\{\\s*data(?::\\s*|(?=\\s*\\}))${name === 'data' ? '' : name}\\s*\\} = useQuery\\(`,
    ).exec(before)
    if (!query) return []
    // It shows the states itself.
    if (
      /\b(?:isPending|isLoading|isError|isFetching|status|error)\b/.test(before)
    )
      return []
    const open = query.index + query[0].length - 1
    return [
      {
        query: before.slice(open + 1, closing(before, open)).trim(),
        index: start + hit.index + 1,
      },
    ]
  })
}

/** Is it a number people read digit by digit: `phone`, `guardianPhone`, `national_id`, `postalCode`? */
const isDigitsName = (name: string) =>
  /(?:^|_)(?:phone|mobile|tel|telephone)(?:_?number)?$|(?:^|_)(?:national_?(?:id|code)|postal_?code)$/i.test(
    name.replace(/([a-z0-9])([A-Z])/g, '$1_$2'),
  )

const viteConfigName = (srcDir: string) =>
  ['ts', 'mts', 'js', 'mjs']
    .map((ext) => `vite.config.${ext}`)
    .find((name) => existsSync(join(srcDir, '..', name)))

/** The app's Vite config without comments, `''` when it has none. */
function viteConfig(srcDir: string): string {
  const name = viteConfigName(srcDir)
  return name ? stripComments(readText(join(srcDir, '..', name))) : ''
}

/** Problems of the app as a whole, which no single source file shows. */
function projectProblems(srcDir: string, all: string[]): Problem[] {
  const problems: Problem[] = []
  const app = join(srcDir, '..')
  const configName = viteConfigName(srcDir)
  const config = viteConfig(srcDir)

  // mock-worker (`mocks/` isn't in `all`)
  const mocks = ['ts', 'tsx', 'js']
    .map((ext) => `mocks/browser.${ext}`)
    .find((file) => existsSync(join(srcDir, file)))
  if (
    mocks &&
    /\bsetupWorker\s*\(/.test(readText(join(srcDir, mocks))) &&
    // Another folder or address: the app knows better.
    !/\bpublicDir\b/.test(config) &&
    !/\bserviceWorker\b/.test(readText(join(srcDir, mocks))) &&
    !existsSync(join(app, 'public/mockServiceWorker.js'))
  )
    problems.push({
      rule: 'mock-worker',
      file: mocks,
      line: 1,
      message:
        'public/mockServiceWorker.js is missing, so the mocks and the panel cannot start',
      fix: `Run in the app folder: ${mswInit(packageManager(app))}`,
      recipe: 'mock-api',
    })

  // vendor-split
  const split =
    /\b(?:codeSplitting|advancedChunks)\s*:\s*\{[\s\S]*?\bmaxSize\s*:/.exec(
      config,
    )
  if (configName && split)
    problems.push({
      rule: 'vendor-split',
      file: `../${configName}`,
      line: lineOf(config, split.index + split[0].length),
      message:
        'maxSize cuts node_modules up by size: the built page can stay blank ("… is not a constructor") while dev works',
      fix: 'Remove the codeSplitting groups. For the "chunks are larger than 500 kB" warning set build: { chunkSizeWarningLimit: 1000 }; every page is already a chunk of its own.',
      recipe: 'setup',
    })

  // panel-strings
  for (const { file, line, attrs } of providers(srcDir, all)) {
    const locale = /\blocale\s*=\s*\{?\s*['"`]([\w-]+)['"`]/.exec(attrs)?.[1]
    if (!locale || /^(?:fa|en)\b/i.test(locale) || /\{\s*\.\.\./.test(attrs))
      continue
    const missing = ['strings', 'uiStrings'].filter(
      (name) => !new RegExp(`\\b${name}\\s*=`).test(attrs),
    )
    if (missing.length)
      problems.push({
        rule: 'panel-strings',
        file,
        line,
        message: `no ${missing.join(' and ')} for "${locale}": those texts stay English`,
        fix: `ravand add panel --locale ${locale} --dry-run (or ravand_scaffold with kinds: ["panel"]) prints modules/Panel/strings.ts with every key; translate it and pass strings={strings} uiStrings={uiStrings}.`,
      })
  }
  const strings = 'modules/Panel/strings.ts'
  if (all.includes(strings)) {
    const text = stripComments(readText(join(srcDir, strings)))
    const english = /^\s*(?:cancel: 'Cancel'|Close: 'Close'),/m.exec(text)
    if (english)
      problems.push({
        rule: 'panel-strings',
        file: strings,
        line: lineOf(text, english.index + english[0].length),
        message: 'the texts are still in English',
        fix: "Translate every value in this file into the panel's language; keep the keys.",
      })
  }
  return problems
}

/** What the missing `index.ts` of a component's folder should say. */
function barrelLine(
  srcDir: string,
  all: string[],
  dir: string,
  name: string,
): string {
  const main =
    [`${name}.tsx`, 'columns.tsx', 'columns.ts'].find((file) =>
      all.includes(`${dir}/${file}`),
    ) ?? `${name}.tsx`
  const path = `${dir}/${main}`
  const names = all.includes(path)
    ? [
        ...readText(join(srcDir, path)).matchAll(
          /^export\s+(?:const|function)\s+(\w+)/gm,
        ),
      ].map((match) => match[1])
    : []
  return `export { ${names.join(', ') || name} } from './${main.replace(/\.tsx?$/, '')}'`
}

/** Does this module call the server itself? Types and pure helpers in modules/API don't. */
function isHttpClient(srcDir: string, target: string): boolean {
  const file = ['.ts', '.tsx', '/index.ts', '']
    .map((end) => join(srcDir, `${target}${end}`))
    .find((path) => /\.tsx?$/.test(path) && existsSync(path))
  // Not found (an alias of the app's own): judge by the folder.
  if (!file) return true
  return /(?<![\w.])fetch\s*\(|\bfrom\s+['"](?:axios|ky|ofetch|redaxios)['"]|^export\s[^'"]*\bfrom\s+['"]\./m.test(
    stripComments(readText(file)),
  )
}

export interface CheckOptions {
  /** The panel's locale, when no `RavandProvider` in `srcDir` says it. */
  locale?: string
}

export function check(
  srcDir: string,
  only?: string[],
  options: CheckOptions = {},
): CheckResult {
  const all = sourceFiles(srcDir)
  const allSet = new Set(all)
  const providerMissingCurrency = findProviderMissingCurrency(srcDir, all)
  const normalizedOnly = only?.map((entry) => normalizeFilter(srcDir, entry))
  const files = normalizedOnly?.length
    ? all.filter((file) =>
        normalizedOnly.some(
          (wanted) =>
            wanted.length > 0 &&
            (file === wanted || file.startsWith(`${wanted}/`)),
        ),
      )
    : all
  if (only?.length && files.length === 0) {
    const examples = all.slice(0, 5)
    const hint = examples.length
      ? ` Example relative paths: ${examples.join(', ')}`
      : ' No .ts/.tsx source files found in this directory.'
    throw new Error(
      `No source files under "${srcDir}" matched filter: ${only.join(', ')}.${hint}`,
    )
  }
  const problems: Problem[] = only?.length ? [] : projectProblems(srcDir, all)
  const suggestions: Problem[] = []
  const escapes: Escape[] = []
  // Every file without its comments, for the rules that look across files.
  let loaded: Map<string, string> | undefined
  const sources = () =>
    (loaded ??= new Map(
      all.map((path) => [path, stripComments(readText(join(srcDir, path)))]),
    ))
  let locale: string | undefined
  const resolvedLocale = () =>
    (locale ??= options.locale ?? panelLocale(srcDir) ?? '')
  const persianDigits = () => /^fa\b(?!.*-nu-)/i.test(resolvedLocale())
  const persianCalendar = () => /^fa\b(?!.*-ca-gregory)/i.test(resolvedLocale())
  let badges: ReturnType<typeof badgeColors> | undefined
  let namedBadges: ReturnType<typeof namedBadgeColors> | undefined
  let toman: boolean | undefined
  let menu: ReturnType<typeof menuEntries> | undefined
  // A panel that names another currency or unit anywhere knows what it writes.
  const inToman = () =>
    (toman ??=
      persianDigits() &&
      ![...sources().values()].some((text) =>
        /\bcurrency\s*[=:]|\bunit\s*[=:]\s*\{?\s*['"]ریال|\bIRR\b/.test(text),
      ))
  let handlers: string[] | null | undefined
  const mocked = () => {
    if (handlers === undefined)
      handlers =
        (!/\bproxy\s*:/.test(viteConfig(srcDir)) &&
          clientAddsNothing(sources()) &&
          mockPaths(srcDir, (path) => stripComments(readText(path)))) ||
        null
    return handlers
  }
  const reportedMissingBarrel = new Set<string>()
  const tabIndexByFile = new Map(
    missingTabIndex(all, sources).map((hit) => [hit.file, hit]),
  )

  for (const file of files) {
    const text = readText(join(srcDir, file))
    const lines = text.split('\n')
    const escaped = new Set<number>()
    lines.forEach((content, index) => {
      const match = /\/\/\s*ravand-escape:?(.*)$/.exec(content)
      if (!match) return
      const reason = match[1].trim()
      if (!reason) {
        problems.push({
          rule: 'escape-reason',
          file,
          line: index + 1,
          message: RULES['escape-reason'],
          fix: 'Add a short reason after the colon, e.g. // ravand-escape: legacy endpoint.',
        })
        return
      }
      escapes.push({ file, line: index + 1, reason })
      // Covers its own line and the next one.
      escaped.add(index + 1)
      escaped.add(index + 2)
    })
    const report = (
      rule: RuleId,
      line: number,
      message: string,
      fix?: string,
      recipe?: string,
    ) => {
      if (escaped.has(line)) return
      const problem: Problem = { rule, file, line, message }
      if (fix) problem.fix = fix
      if (recipe) problem.recipe = recipe
      problems.push(problem)
    }
    const suggest = (
      rule: RuleId,
      line: number,
      message: string,
      fix: string,
      recipe: string,
    ) => {
      if (!escaped.has(line))
        suggestions.push({ rule, file, line, message, fix, recipe })
    }

    const stripped = stripComments(text)
    const mod = parseModulePath(file)
    const module = mod?.top || undefined
    const isRoute = file.startsWith('routes/')
    const isFeatureApi =
      /^modules\/[^/]+(?:\/modules\/[^/]+)*\/api\.tsx?$/.test(file)
    const isSessionModule =
      /^modules\/(?:Auth|Panel)\/(?:auth|session)\.ts$/.test(file)
    const isApi =
      isFeatureApi || isSessionModule || file.startsWith('modules/API/')
    const isCopiedUi = file.startsWith('components/ui/')

    const fileImports = imports(stripped)
    const importsBonyadUi = fileImports.some(
      (s) =>
        s.specifier === '@bonyad/ui' || s.specifier.startsWith('@bonyad/ui/'),
    )

    for (const statement of fileImports) {
      const { specifier, line } = statement
      // package-subpath
      if (
        specifier === '@bonyad/ravand' ||
        (specifier.startsWith('@bonyad/ravand/') &&
          !/^@bonyad\/ravand\/(app|router|table|form|layouts|dialog|styles\.css)$/.test(
            specifier,
          ))
      ) {
        report(
          'package-subpath',
          line,
          `"${specifier}": use @bonyad/ravand/<${RAVAND_MODULES.join('|')}>`,
          `Import from a Ravand module subpath: @bonyad/ravand/<${RAVAND_MODULES.join('|')}>.`,
          'setup',
        )
      }
      if (
        specifier === '@bonyad/ui' ||
        /^@bonyad\/ui\/(src|dist)\//.test(specifier)
      ) {
        report(
          'package-subpath',
          line,
          `"${specifier}": import @bonyad/ui/<name>`,
          "Import each component from its subpath, e.g. import { Button } from '@bonyad/ui/button'.",
        )
      }
      // module-import
      if (specifier.startsWith('.')) {
        const target = posix.normalize(
          posix.join(posix.dirname(file), specifier),
        )
        if (module && moduleOf(`${target}/`) !== module) {
          report(
            'module-import',
            line,
            `"${specifier}" leaves modules/${module}: import it with @/${target}`,
            `Replace "${specifier}" with "@/${target}".`,
          )
        } else if (isRoute && !target.startsWith('routes/')) {
          report(
            'module-import',
            line,
            `"${specifier}": routes import modules with @/${target}`,
            `Replace "${specifier}" with "@/${target}".`,
            'offset-list',
          )
        }
      } else if (module && specifier.startsWith(`@/modules/${module}/`)) {
        report(
          'module-import',
          line,
          `"${specifier}" is inside modules/${module}: use a relative path`,
          'Use a relative import (e.g. "./...") for files inside the same feature module.',
        )
      }
      // http-client
      const target = specifier.startsWith('.')
        ? posix.normalize(posix.join(posix.dirname(file), specifier))
        : specifier.replace(/^@\//, '')
      if (
        !isApi &&
        /^modules\/API(\/|$)/.test(target) &&
        !statement.typeOnly &&
        isHttpClient(srcDir, target)
      ) {
        const values = statement.names.filter((name) => !/Error$/.test(name))
        if (values.length)
          report(
            'http-client',
            line,
            `${values.join(', ')} from "${specifier}": call the API from modules/<Feature>/api.ts`,
            'Move API calls into modules/<Feature>/api.ts and expose queryOptions / mutationOptions.',
            'offset-list',
          )
      }
      if (
        !isApi &&
        !statement.typeOnly &&
        /^(axios|ky|ofetch|redaxios)$/.test(specifier)
      ) {
        report(
          'http-client',
          line,
          `"${specifier}": only api.ts / modules/API call the server`,
          'Move HTTP calls into modules/<Feature>/api.ts (or modules/API/).',
          'offset-list',
        )
      }
      // ravand-form
      if (
        specifier === '@tanstack/react-form' &&
        !statement.typeOnly &&
        statement.names.includes('useForm')
      ) {
        report(
          'ravand-form',
          line,
          'useForm from "@tanstack/react-form": use useAppForm from @bonyad/ravand/form',
          "Use useAppForm from '@bonyad/ravand/form' with form.AppField and field.<Input>.",
          'form',
        )
      }
      // icons, class utils
      if (/^lucide-react/.test(specifier))
        report(
          'icons',
          line,
          '"lucide-react": use @tabler/icons-react',
          "Replace lucide-react with Tabler icons from '@tabler/icons-react'.",
        )
      if (
        !isCopiedUi &&
        /^(class-variance-authority|clsx|tailwind-merge|@\/lib\/utils)$/.test(
          specifier,
        )
      ) {
        report(
          'class-utils',
          line,
          `"${specifier}": use cn / tv from tailwind-variants`,
          "Import cn and tv from 'tailwind-variants' instead.",
        )
      }
    }

    if (!isApi) {
      for (const match of stripped.matchAll(/(?<![\w.])fetch\s*\(/g)) {
        report(
          'http-client',
          lineOf(stripped, match.index),
          'fetch(): call the API from modules/<Feature>/api.ts',
          'Move fetch() calls into modules/<Feature>/api.ts and expose queryOptions / mutationOptions.',
          'offset-list',
        )
      }
    }

    if (isFeatureApi) {
      for (const match of stripped.matchAll(
        /(?<![\w.])toast\.(?:success|error)\s*\(/g,
      )) {
        report(
          'mutation-toast',
          lineOf(stripped, match.index),
          'manual toast in api.ts: declare meta on mutationOptions instead',
          'Declare meta: { successMessage, errorMessage, invalidates } on mutationOptions instead of manual toasts.',
          'bulk-and-row-actions',
        )
      }
    }

    // mock-path: `/products` beside a handler of `/api/products` gets index.html.
    const paths = isFeatureApi ? mocked() : null
    const wrong = paths ? unansweredPath(stripped, paths) : undefined
    if (wrong?.handler)
      report(
        'mock-path',
        lineOf(stripped, wrong.index),
        `no mock handler answers ${wrong.path} (the handler is ${wrong.handler}), so the app's own index.html comes back and the page shows an error`,
        `Request ${wrong.expected}${wrong.more ? `, and correct the ${wrong.more > 1 ? `${wrong.more} other paths` : 'other path'} of this file the same way` : ''}. api.ts and src/mocks/handlers use the same full paths.`,
        'mock-api',
      )
    else if (wrong)
      suggest(
        'mock-path',
        lineOf(stripped, wrong.index),
        `no mock handler answers ${wrong.path}${wrong.more ? ` (and ${wrong.more} more of this file)` : ''}: without a backend the page shows an error`,
        'Add a handler with this path to src/mocks/handlers, unless a real backend answers it.',
        'mock-api',
      )

    // blank-page: `if (!order.data) return null`.
    if (/(?:^|\/)Page\.tsx$/.test(file))
      for (const { query, index } of blankPages(stripped))
        report(
          'blank-page',
          lineOf(stripped, index),
          'the page is blank while its data loads, and stays blank after an error',
          `Write const { data } = useSuspenseQuery(${query}) without this line: the router shows PendingPage while it loads, and ErrorPage with a retry. In the route: loader: ({ context }) => context.queryClient.ensureQueryData(…).`,
          'tabs',
        )

    // utc-day: local Date -> toISOString().slice(0, 10) gives UTC day (yesterday after midnight in +TZ).
    for (const { index } of utcDayCalls(stripped))
      suggest(
        'utc-day',
        lineOf(stripped, index),
        'toISOString().slice(0, 10) on a local Date returns the UTC day, not the local day (yesterday between 00:00 and 03:30 in Tehran)',
        "Use toISODate(new Date()) from '@bonyad/ui/lib/locale' (or format the local year, month and day with getFullYear/getMonth/getDate).",
        'form',
      )

    // conditional-required: required schema field rendered only under a condition.
    for (const { index, field, schema } of conditionalRequiredFields(
      file,
      stripped,
      sources,
    ))
      suggest(
        'conditional-required',
        lineOf(stripped, index),
        `field "${field}" is required in ${schema} but rendered only conditionally: when hidden, validation can block Save with no visible error`,
        `Mark "${field}" as .optional() in ${schema} and enforce it with .superRefine(...) only when the condition holds.`,
        'form',
      )

    if (file.endsWith('.tsx') && importsBonyadUi) {
      for (const match of stripped.matchAll(/\basChild\b/g)) {
        report(
          'as-child',
          lineOf(stripped, match.index),
          'asChild is a Radix prop; @bonyad/ui uses UI SDK',
          '@bonyad/ui uses UI SDK, not Radix: replace asChild with the render prop, e.g. render={<Link ... />}',
        )
      }
    }

    // keyboard-listener: one hotkey system, so `?`, the palette and dialogs know every shortcut.
    if (!isCopiedUi) {
      for (const match of stripped.matchAll(
        /addEventListener\(\s*['"`](keydown|keyup|keypress)['"`]/g,
      )) {
        report(
          'keyboard-listener',
          lineOf(stripped, match.index),
          `${match[1]} listener: register the shortcut with useHotkey`,
          "Replace the listener with useHotkey('Mod+K', action, { meta: { name } }) from @tanstack/react-hotkeys (reuse ravandHotkeys from @bonyad/ravand/app); meta.name lists it in ? and CommandPalette.",
          'keyboard-shortcuts',
        )
      }
    }

    // column-label: DataTableColumnHeader in a header function without meta.label hides the title in cards and menus.
    if (file.endsWith('.tsx') && stripped.includes('DataTableColumnHeader')) {
      for (const match of stripped.matchAll(/\bheader\s*:\s*\([^)]*\)\s*=>/g)) {
        // Find the enclosing column options `{ ... }` literal.
        let open = -1
        let depth = 0
        for (let i = match.index - 1; i >= 0; i--) {
          const ch = stripped[i]
          if (ch === '}') depth++
          else if (ch === '{') {
            if (depth === 0) {
              open = i
              break
            }
            depth--
          }
        }
        if (open === -1) continue
        let close = -1
        depth = 0
        for (let i = open; i < stripped.length; i++) {
          const ch = stripped[i]
          if (ch === '{') depth++
          else if (ch === '}') {
            depth--
            if (depth === 0) {
              close = i
              break
            }
          }
        }
        if (close === -1) continue
        const body = stripped.slice(open, close + 1)
        const afterHeader = stripped.slice(match.index, close + 1)
        // Only check if this `header:` property itself renders DataTableColumnHeader.
        const nextProp = /\n\s*(?:cell|meta|enable\w+|size|id)\s*:/.exec(
          afterHeader,
        )
        const headerExpr = nextProp
          ? afterHeader.slice(0, nextProp.index)
          : afterHeader
        if (!headerExpr.includes('DataTableColumnHeader')) continue
        if (!/\bmeta\s*:\s*\{[\s\S]*?\blabel\s*:/.test(body)) {
          report(
            'column-label',
            lineOf(stripped, match.index),
            'header renders DataTableColumnHeader without meta.label: cards, card sort and Columns menu will show the raw column id',
            "Use a plain string header (e.g. header: 'Title') — DataTable renders DataTableColumnHeader automatically for fields in tableSearch.sort — or add meta: { label: 'Title' }.",
            'offset-list',
          )
        }
      }
    }

    // enum-labels: z.enum(LABELS).meta({ options: LABELS }) accepts the labels, not their keys.
    for (const match of stripped.matchAll(
      /\bz\s*\.\s*enum\(\s*(\w+)\s*\)[^;{}]*?\.meta\(\s*\{[^{}]*?\boptions\s*:\s*(\w+)/g,
    )) {
      if (match[1] !== match[2]) continue
      report(
        'enum-labels',
        lineOf(stripped, match.index),
        `z.enum(${match[1]}) gets the value → label record, so the labels are its values and its type is only string`,
        `Give z.enum the list of values (e.g. export const STATUSES = ['paid', 'sent'] as const) and keep ${match[1]} in options.`,
        'offset-list',
      )
    }

    // filter-options: an enum filter without options shows `in_visit` to the user.
    if (stripped.includes('tableSearch'))
      for (const filter of rawFilters(sources(), file)) {
        const shown = filter.values.slice(0, 3).join(', ')
        report(
          'filter-options',
          lineOf(stripped, filter.index),
          `filter "${filter.key}" has no options, so the filter bar shows its raw values${shown ? ` (${shown}${filter.values.length > 3 ? ', …' : ''})` : ''}`,
          `Write ${filter.meta}${filter.import ? ` and ${filter.import}` : ''}. Choices that come from the server (a doctor) are z.string() without options here, and useTableSearch(route, schema, { options: { doctorId: names } }) in the page. A filter the page shows itself: .meta({ hidden: true }).`,
          'offset-list',
        )
      }

    // package-export: a guessed name, with the real ones.
    for (const { name, index, module: from, fix } of unknownRavandExports(
      join(srcDir, '..'),
      stripped,
    ))
      report(
        'package-export',
        lineOf(stripped, index),
        `@bonyad/ravand/${from} has no ${name}, so the app does not build`,
        fix,
      )

    // wrapper: `useTableContext must be used within an AppTable`, which no type or build shows.
    if (file.endsWith('.tsx'))
      for (const { part, owner, kind, index, layout } of partsOutside(stripped))
        report(
          'wrapper',
          lineOf(stripped, index),
          `<${part}> is outside ${kind === 'table' ? `<${owner}.AppTable>` : `<Form form={${owner}}>`}, so the page crashes in the browser`,
          kind === 'table'
            ? layout
              ? `Put <${owner}.AppTable> around <${layout}>: a prop of it is not among its children.`
              : `Put one <${owner}.AppTable> around the whole list: the toolbar, the table, the pagination and what is between them.`
            : `Move the button into <Form form={${owner}}> (@bonyad/ravand/form), in its <FormActions>${layout ? `, or put the <Form> around <${layout}>` : ''}. <${owner}.AppForm> alone is not enough: the button would submit nothing.`,
          kind === 'table' ? 'offset-list' : 'form',
        )

    // cell-digits: a phone number in Latin digits among Persian ones.
    if (/<cell\.LtrCell\b/.test(stripped) && persianDigits())
      for (const m of stripped.matchAll(
        /\baccessor\(\s*['"](\w+)['"]\s*,\s*(?=\{)/g,
      )) {
        if (!isDigitsName(m[1])) continue
        const open = m.index + m[0].length
        const column = stripped.slice(open, closing(stripped, open))
        const cell = /<cell\.LtrCell\b/.exec(column)
        if (
          cell &&
          !/\bdigits\b|\.\.\./.test(tagAttributes(column, cell.index))
        )
          report(
            'cell-digits',
            lineOf(stripped, open + cell.index),
            `"${m[1]}" shows Latin digits in a Persian table`,
            "Write <cell.LtrCell digits />: the panel's own digits, still left to right.",
            'offset-list',
          )
      }

    if (file.endsWith('.tsx') && persianDigits())
      for (const m of stripped.matchAll(/>\s*\{((?:\w+\??\.)+(\w+))\}\s*</g))
        if (isDigitsName(m[2]))
          report(
            'cell-digits',
            lineOf(stripped, m.index + m[0].indexOf('{')),
            `"${m[1]}" shows Latin digits in a Persian page`,
            `Write <span dir="ltr">{formatDigits(${m[1]})}</span>, with formatDigits from useLocale() (@bonyad/ui/locale).`,
          )

    // What people see at once: visual-checks.ts.
    const visual = (rule: RuleId, hits: VisualHit[], recipe?: string) => {
      for (const { index, message, fix } of hits)
        report(rule, lineOf(stripped, index), message, fix, recipe)
    }
    if (!isCopiedUi) {
      for (const index of wrappedTables(stripped))
        suggest(
          'table-card',
          lineOf(stripped, index),
          'DataTable renders its own card.',
          'Remove the surrounding Card or bg-card wrapper. Keep AppTable.',
          'offset-list',
        )
      for (const attr of stripped.matchAll(
        /\bclassName\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\})/g,
      ))
        for (const m of attr[0].matchAll(
          /(?<=[\s:"'\x60])bg-(warning|success|info|destructive)\/[3-9]\d(?=[!\s"'\x60])/g,
        ))
          suggest(
            'status-tint',
            lineOf(stripped, attr.index + m.index),
            `'${m[0]}' can obscure status text.`,
            `Use tone-${m[1]} bg-tone-soft/16 text-tone-text for a subtle status background.`,
            'offset-list',
          )
      if (stripped.includes('var(--'))
        visual(
          'status-color',
          statusColors(stripped, (badges ??= badgeColors(sources()))),
          'dashboard-page',
        )
      if (
        stripped.includes('var(--') ||
        /\b(?:radialArc|defineChart)\(/.test(stripped) ||
        /<Chart\b/.test(stripped)
      )
        visual(
          'duplicate-chart-color',
          duplicateChartColors(
            stripped,
            (namedBadges ??= namedBadgeColors(sources())),
          ),
          'dashboard-page',
        )
      if (file.endsWith('.tsx') && stripped.includes('<FormDialog'))
        visual(
          'dialog-cancel',
          dialogDuplicateCancel(stripped, sources()),
          'form',
        )
      if (/\bcolumns\s*\(\s*\[/.test(stripped))
        for (const { index, message, fix } of wideTables(
          file,
          stripped,
          sources(),
        ))
          suggest(
            'wide-table',
            lineOf(stripped, index),
            message,
            fix,
            'offset-list',
          )
      visual('chart-numbers', donutNumbers(stripped), 'dashboard-page')
      visual('bar-zero', barsFromZero(stripped))
      visual('phone-cards', phoneCards(file, stripped), 'dashboard-page')
      if (file.endsWith('.tsx'))
        for (const { index, message, fix } of sidebarGrids(file, stripped))
          suggest(
            'sidebar-grid',
            lineOf(stripped, index),
            message,
            fix,
            'dashboard-page',
          )
      if (persianCalendar())
        for (const { index, message, fix } of persianMonthGrouping(
          file,
          stripped,
        ))
          suggest(
            'persian-month-group',
            lineOf(stripped, index),
            message,
            fix,
            'dashboard-page',
          )
      if (stripped.includes('<field.'))
        visual('field-row', fieldRows(stripped), 'form')
      visual('form-footer', formFooters(stripped), 'form')
      if (/(?:^|\/)Page\.tsx$/.test(file) && /Form\b/.test(stripped))
        visual('form-card', formCards(file, stripped, sources()), 'form')
      if (/\bmenu\s*:/.test(stripped))
        visual(
          'short-title',
          longMenuTitles((menu ??= menuEntries(sources())), file),
        )
      visual('record-title', recordTitles(file, stripped, allSet), 'tabs')
      visual('card-title', cardTitles(stripped), 'offset-list')
      if (stripped.includes('ریال') && inToman())
        visual('money-unit', rialTexts(stripped))
    }

    // error-message: `error instanceof Error ? error.message` shows "Failed to fetch" to the user.
    const anyMessage =
      /\btoMessage\s*:\s*\(?\s*(\w+)[^)=]*\)?\s*=>\s*\(?\s*\1\s+instanceof\s+Error\s*(?:&&[^?]*)?\?\s*\1\.message/.exec(
        stripped,
      )
    if (anyMessage)
      suggest(
        'error-message',
        lineOf(stripped, anyMessage.index),
        "toMessage shows any error's message, so a lost connection shows the browser's English text (Failed to fetch)",
        "Write error instanceof ApiError ? error.message : '…', with the panel's own text for everything else, and throw your own texts for the user as new ApiError(text, 422, null).",
        'setup',
      )

    // actions-column: use actionsColumn() instead of hand-made id: 'actions' columns.
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      for (const match of stripped.matchAll(
        /\bdisplay\s*\(\s*\{[\s\S]{0,200}?\bid\s*:\s*['"]actions['"]/g,
      )) {
        report(
          'actions-column',
          lineOf(stripped, match.index),
          "hand-made actions column: use actionsColumn() from '@bonyad/ravand/table'",
          "Replace col.display({ id: 'actions', … }) with actionsColumn<Row>((row) => <RowAction label=\"…\" … />) from '@bonyad/ravand/table'.",
          'offset-list',
        )
      }
    }

    // create-button: every list's "new" button answers C. A dashboard or one record isn't a list.
    if (
      /^modules\/.*\/Page\.tsx$/.test(file) &&
      !/\/(?:Dashboard|Overview|Home|Detail)\/Page\.tsx$/.test(file)
    ) {
      const at = plainCreateButton(stripped)
      if (at !== undefined)
        report(
          'create-button',
          lineOf(stripped, at),
          'the page\'s "new" button has no C shortcut: use CreateButton',
          `Import CreateButton from '@bonyad/ravand/layouts' and write <CreateButton render={<Link to="/…/new" />} permission="….write">New …</CreateButton>, or onClick={() => void showModal(…)} for a dialog. It has the plus icon, the C key and the permission check.`,
          'offset-list',
        )
      else if (!/<CreateButton\b/.test(stripped)) {
        const byHand = /\buseHotkey\(\s*ravandHotkeys\.create\b/.exec(stripped)
        if (byHand)
          suggest(
            'create-button',
            lineOf(stripped, byHand.index),
            'the "new" button and its C key are wired by hand: CreateButton does both now',
            "Replace the button, useHotkey(ravandHotkeys.create, …) and <HotkeyKbd> with <CreateButton> from '@bonyad/ravand/layouts'.",
            'offset-list',
          )
      }
    }

    // money-currency: non-Persian RavandProvider without currency renders bare numbers in MoneyCell / formatMoney.
    if (providerMissingCurrency) {
      const currencyFix = `Pass currency="USD" (or your ISO 4217 code) to <RavandProvider> in ${providerMissingCurrency} (passing unit="..." only appends a suffix without a currency symbol or decimals). Only this amount has a currency? <cell.MoneyCell currency="USD" /> or formatMoney(value, { currency: 'USD' }).`
      if (file.endsWith('.tsx')) {
        for (const match of stripped.matchAll(/<(?:cell\.)?MoneyCell\b/g)) {
          if (
            /\b(?:unit|currency)\s*=/.test(tagAttributes(stripped, match.index))
          )
            continue
          report(
            'money-currency',
            lineOf(stripped, match.index),
            `MoneyCell without currency on <RavandProvider> (${providerMissingCurrency}) formats bare numbers outside Persian`,
            currencyFix,
            'setup',
          )
        }
      }
      // Only the panel's own formatter: an app may have a `formatMoney` of its own.
      const usesPanelMoney =
        /\bformatMoney\b[^;=]*\}\s*=\s*use(?:Locale|RavandStrings)\s*\(/.test(
          stripped,
        )
      if (usesPanelMoney) {
        for (const idx of singleArgFormatMoneyCalls(stripped)) {
          report(
            'money-currency',
            lineOf(stripped, idx),
            `formatMoney() without currency on <RavandProvider> (${providerMissingCurrency}) formats bare numbers outside Persian`,
            currencyFix,
            'setup',
          )
        }
      }
    }

    if (isRoute) {
      // tab-index: a tab layout without an index route shows a blank page below the tabs.
      const tabHit = tabIndexByFile.get(file)
      if (tabHit) {
        const target = `${tabHit.childDir}/index.tsx`
        report(
          'tab-index',
          tabHit.line,
          'tab layout has no index route, so opening this address shows a blank page below the tabs',
          tabHit.firstTab
            ? `Rename ${tabHit.childDir}/${tabHit.firstTab} to ${target} (keeping staticData.tab on it), or add ${target} as the default tab.`
            : `Add ${target} with staticData.tab so it is both the default view and the first tab.`,
          'tabs',
        )
      }

      // flat-route
      const base = posix.basename(file)
      const extMatch = /\.tsx?$/.exec(base)
      const ext = extMatch?.[0] ?? '.tsx'
      const stem = base.slice(0, -ext.length)
      if (
        stem.includes('.') &&
        !stem.startsWith('__') &&
        !stem.startsWith('.')
      ) {
        const parts = stem.split('.')
        const isSpecialSuffix =
          parts.length === 2 && /^(lazy|route)$/.test(parts[1])
        if (!isSpecialSuffix) {
          const dir = posix.dirname(file)
          const hasSiblingLayout =
            allSet.has(`${dir}/${parts[0]}.tsx`) ||
            allSet.has(`${dir}/${parts[0]}.ts`)
          if (!hasSiblingLayout) {
            const suggested = `${dir}/${parts.join('/')}${ext}`
            report(
              'flat-route',
              1,
              `${file}: flat dotted route without sibling ${parts[0]}${ext} layout`,
              `Move '${file}' into a folder as '${suggested}' to avoid the TanStack router-plugin generator bug.`,
              'tabs',
            )
          }
        }
      }

      const routeFix =
        'Keep route files to createFileRoute(...) options only; move components, hooks, and helpers into modules/<Feature>/.'
      for (const match of stripped.matchAll(
        /^export\s+(?:const|function|let|class)\s+(\w+)/gm,
      )) {
        if (match[1] !== 'Route')
          report(
            'route-file',
            lineOf(stripped, match.index),
            `exports ${match[1]}: a route file exports only Route`,
            routeFix,
            'offset-list',
          )
      }
      for (const match of stripped.matchAll(/^export\s+(?:default|\{)/gm)) {
        report(
          'route-file',
          lineOf(stripped, match.index),
          'a route file exports only Route',
          routeFix,
          'offset-list',
        )
      }
      for (const match of stripped.matchAll(/(?<![\w.])(use[A-Z]\w*)\s*\(/g)) {
        report(
          'route-file',
          lineOf(stripped, match.index),
          `${match[1]}(): hooks belong in the page (modules/…)`,
          routeFix,
          'offset-list',
        )
      }
      for (const match of stripped.matchAll(
        /^(?:async\s+)?function\s+(\w+)/gm,
      )) {
        report(
          'route-file',
          lineOf(stripped, match.index),
          `function ${match[1]}: move it to the module`,
          routeFix,
          'offset-list',
        )
      }
      for (const match of stripped.matchAll(
        /^const\s+([A-Z]\w*)\s*=\s*(?:\([^)]*\)|\w+)\s*=>/gm,
      )) {
        report(
          'route-file',
          lineOf(stripped, match.index),
          `component ${match[1]}: move it to the module`,
          routeFix,
          'offset-list',
        )
      }
    }

    // component-file: applies to any components/ folder (top-level, module, sub-module, or nested) outside components/ui/
    if (!isCopiedUi) {
      const segments = file.split('/')
      for (let i = 0; i < segments.length; i++) {
        if (segments[i] !== 'components') continue
        const compName = segments[i + 1]
        if (!compName) continue
        const prefix = segments.slice(0, i + 1).join('/')
        if (i + 1 === segments.length - 1) {
          report(
            'component-file',
            1,
            `${prefix}/${compName}: move it to ${prefix}/<Name>/<Name>.tsx with an index.ts barrel`,
            `Move the file into ${prefix}/<Name>/<Name>.tsx and add ${prefix}/<Name>/index.ts.`,
          )
          break
        }
        // A folder named after its columns (`invoiceColumns`) isn't a component.
        const columnsOf = /^(\w+?)Columns$/.exec(compName)?.[1]
        if (columnsOf) {
          const table = `${prefix}/${columnsOf[0].toUpperCase()}${columnsOf.slice(1)}Table`
          report(
            'component-file',
            1,
            `${prefix}/${compName}/: columns belong to their table's folder`,
            `Move the columns to ${table}/columns.tsx, and export them from ${table}/index.ts (export { … } from './columns').`,
            'offset-list',
          )
          break
        }
        if (!PASCAL_CASE.test(compName)) {
          report(
            'component-file',
            1,
            `${prefix}/${compName}/: the folder is the component's PascalCase name`,
            `Rename ${prefix}/${compName}/ to PascalCase.`,
          )
          break
        }
        const compDir = `${prefix}/${compName}`
        const hasBarrel =
          allSet.has(`${compDir}/index.ts`) ||
          allSet.has(`${compDir}/index.tsx`)
        if (!hasBarrel && !reportedMissingBarrel.has(compDir)) {
          reportedMissingBarrel.add(compDir)
          report(
            'component-file',
            1,
            `${compDir}/ is missing an index.ts barrel export`,
            `Add ${compDir}/index.ts: ${barrelLine(srcDir, all, compDir, compName)}`,
          )
        }
      }
    }

    if (mod) {
      if (mod.looseInModules) {
        report(
          'module-folder',
          1,
          `${file}: files inside modules/ must live in a PascalCase module folder`,
          `Move ${file} into ${mod.dir}/<Name>/Page.tsx (or a PascalCase module folder).`,
        )
      }
      const badSegment = mod.chain.find((name) => !PASCAL_CASE.test(name))
      if (badSegment) {
        report(
          'module-folder',
          1,
          `${file}: module folder "${badSegment}" must be PascalCase`,
          `Rename the module folder "${badSegment}" to PascalCase.`,
        )
      }
    }

    if (mod && !mod.looseInModules && mod.top !== 'API') {
      const { rest, top, chain, dir } = mod
      const sing = singular(top)
      // page-name
      if (rest === 'Page.tsx') {
        const exported = [
          ...stripped.matchAll(
            /^export\s+(?:function|const)\s+([A-Z]\w*Page)\b/gm,
          ),
        ].map((m) => m[1])
        const allowed =
          chain.length === 1
            ? [...new Set([`${top}Page`, `${sing}Page`])]
            : (() => {
                const leaf = chain[chain.length - 1]
                const subChain = chain.slice(1).join('')
                return [
                  ...new Set([
                    `${top}${leaf}Page`,
                    `${sing}${leaf}Page`,
                    `${top}${subChain}Page`,
                    `${sing}${subChain}Page`,
                  ]),
                ]
              })()
        if (!exported.some((name) => allowed.includes(name))) {
          const expected =
            allowed.length === 1
              ? allowed[0]
              : `${allowed[0]} (or ${allowed[1]})`
          report(
            'page-name',
            1,
            `${dir}/Page.tsx should export ${expected}${exported.length ? `, not ${exported[0]}` : ''}`,
            exported.length
              ? `Rename ${exported[0]} to ${allowed.at(-1)} here and in its route: a page, also a tab's, is named <Feature><Folder>Page.`
              : `Export ${expected} from ${dir}/Page.tsx.`,
            'offset-list',
          )
        }
      } else if (/^(\w+)Page\.tsx$/.test(rest)) {
        const role = /^(\w+)Page\.tsx$/.exec(rest)![1]
        if (role === 'List' || role === top || role === sing) {
          report(
            'page-name',
            1,
            `${rest}: put the module's main page in Page.tsx`,
            `Rename ${dir}/${rest} to ${dir}/Page.tsx (exporting ${top}Page).`,
            'offset-list',
          )
        } else {
          report(
            'page-name',
            1,
            `${rest}: put child pages in modules/${role}/Page.tsx`,
            `Move ${dir}/${rest} to ${dir}/modules/${role}/Page.tsx (exporting ${sing}${role}Page).`,
            'offset-list',
          )
        }
      } else if (!rest.includes('/') && rest !== 'Layout.tsx') {
        for (const match of stripped.matchAll(
          /^export\s+(?:function|const)\s+([A-Z]\w*Page)\b/gm,
        )) {
          const target = targetPagePath(mod, match[1])
          report(
            'page-name',
            lineOf(stripped, match.index),
            `${match[1]} is a page: put it in ${target}`,
            `Move ${match[1]} into ${target}.`,
            'offset-list',
          )
        }
      }
    }
  }

  return { root: srcDir, files: files.length, problems, suggestions, escapes }
}

export function formatCheck(result: CheckResult): string {
  const show = (p: Problem) => {
    const out = [`${p.file}:${p.line}  ${p.rule}  ${p.message}`]
    if (p.fix) {
      out.push(`  fix: ${p.fix}${p.recipe ? ` (recipe: ${p.recipe})` : ''}`)
    }
    return out
  }
  const lines = result.problems.flatMap(show)
  if (result.suggestions.length)
    lines.push(
      '',
      `suggestions (${result.suggestions.length}): this works, a newer way is shorter or safer`,
      ...result.suggestions.flatMap(show),
    )
  if (result.escapes.length) {
    lines.push(
      '',
      `ravand-escape (${result.escapes.length}):`,
      ...result.escapes.map((e) => `  ${e.file}:${e.line}  ${e.reason}`),
    )
  }
  lines.push(
    '',
    `${result.files} files, ${result.problems.length} problem${result.problems.length === 1 ? '' : 's'}, ${result.escapes.length} escape${result.escapes.length === 1 ? '' : 's'}`,
  )
  return lines.join('\n').trim()
}

/** Finds the app's `src/` from a path given by the user (the app, its src, or a file in it). */
export function resolveSrc(dir: string): string {
  if (existsSync(join(dir, 'src'))) return join(dir, 'src')
  if (existsSync(dir)) return dir
  throw new Error(
    `Path not found: "${dir}". Pass the absolute path to the app folder (containing src/).`,
  )
}
