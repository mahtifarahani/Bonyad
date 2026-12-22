// `ravand check`: the app-structure rules of the Ravand guidelines, run on an app's `src/`.
import { existsSync } from 'node:fs'
import { isAbsolute, join, posix, relative } from 'node:path'

import { readText, sourceFiles } from './files.js'
import { singular } from './names.js'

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
  | 'route-file'
  | 'flat-route'
  | 'page-name'
  | 'component-file'
  | 'http-client'
  | 'icons'
  | 'class-utils'
  | 'base-ui-as-child'
  | 'ravand-form'
  | 'mutation-toast'
  | 'escape-reason'
  | 'keyboard-listener'
  | 'column-label'

export const RULES: Record<RuleId, string> = {
  'package-subpath':
    'Packages are imported by subpath: @bonyad/ravand/<app|router|table|form|layouts|dialog>, @bonyad/ui/<name>.',
  'module-import':
    'Across modules import with @/modules/…; inside a module use relative paths.',
  'route-file':
    'Route files hold only route options: export Route, no hooks, no components, no fetching.',
  'flat-route':
    'Keep nested route files in folders (e.g. routes/(app)/orders/new.tsx) instead of flat dotted files without a sibling layout.',
  'page-name':
    'A page lives in modules/<Feature>/<Role>Page.tsx (exporting <Feature><Role>Page) or modules/<Feature>/<Feature>Page.tsx (exporting <Feature>Page); the feature name can be singular.',
  'component-file':
    'A module component lives in components/<Name>/<Name>.tsx (helpers next to it in the same folder).',
  'http-client':
    'Only modules/<Feature>/api.ts calls the HTTP client (or fetch).',
  icons: 'Icons come from @tabler/icons-react.',
  'class-utils':
    'cn and tv come from tailwind-variants (no cva, clsx, tailwind-merge or @/lib/utils) outside copied components/ui.',
  'base-ui-as-child':
    '@bonyad/ui uses Base UI (render prop), not Radix asChild.',
  'ravand-form':
    'Use useAppForm from @bonyad/ravand/form instead of useForm from @tanstack/react-form.',
  'mutation-toast':
    'Declare meta.successMessage / meta.errorMessage on mutationOptions instead of manual toast calls in api.ts.',
  'escape-reason': '`// ravand-escape:` needs a reason.',
  'keyboard-listener':
    'Keyboard shortcuts use useHotkey from @tanstack/react-hotkeys, not keydown / keyup listeners.',
  'column-label':
    'Use a plain string header (DataTable renders DataTableColumnHeader automatically for fields in tableSearch.sort), or set meta: { label } when rendering DataTableColumnHeader in a header function.',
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

/** Target filename for a misplaced `*Page` export inside `modules/<Feature>/`. */
function targetPageFile(module: string, exportName: string): string {
  const prefixes = [module, singular(module)].sort(
    (a, b) => b.length - a.length,
  )
  for (const prefix of prefixes) {
    if (exportName.startsWith(prefix)) {
      const rest = exportName.slice(prefix.length)
      if (rest === 'Page') return `${exportName}.tsx`
      if (/^[A-Z]\w*Page$/.test(rest)) return `${rest}.tsx`
    }
  }
  return `${exportName}.tsx`
}

/** `modules/Orders/...` → `Orders`. */
const moduleOf = (file: string) => /^modules\/([^/]+)\//.exec(file)?.[1]

/**
 * Replaces JS/TS line and block comments with spaces while preserving newlines,
 * so regex scans keep accurate line numbers and ignore commented-out code.
 */
function stripComments(text: string): string {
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

export function check(srcDir: string, only?: string[]): CheckResult {
  const all = sourceFiles(srcDir)
  const allSet = new Set(all)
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
  const problems: Problem[] = []
  const escapes: Escape[] = []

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

    const stripped = stripComments(text)
    const module = moduleOf(file)
    const isRoute = file.startsWith('routes/')
    const isFeatureApi = /^modules\/[^/]+\/api\.tsx?$/.test(file)
    const isApi = isFeatureApi || file.startsWith('modules/API/')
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
      if (!isApi && /^modules\/API(\/|$)/.test(target) && !statement.typeOnly) {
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
      if (!isApi && /^(axios|ky|ofetch|redaxios)$/.test(specifier)) {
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

    if (file.endsWith('.tsx') && importsBonyadUi) {
      for (const match of stripped.matchAll(/\basChild\b/g)) {
        report(
          'base-ui-as-child',
          lineOf(stripped, match.index),
          'asChild is a Radix prop; @bonyad/ui uses Base UI',
          '@bonyad/ui uses Base UI, not Radix: replace asChild with the render prop, e.g. render={<Link ... />}',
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

    if (isRoute) {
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

    if (module && module !== 'API') {
      const rest = file.slice(`modules/${module}/`.length)
      // page-name
      const page = /^(\w*)Page\.tsx$/.exec(rest)
      if (page) {
        const role = page[1]
        const exported = [
          ...stripped.matchAll(/^export\s+(?:function|const)\s+(\w+Page)\b/gm),
        ].map((m) => m[1])
        const sing = singular(module)
        const isFeaturePage = role === module || role === sing
        const allowed = [
          ...new Set(
            isFeaturePage
              ? [
                  `${module}Page`,
                  `${sing}Page`,
                  // <Feature><Role>Page, where the role repeats the feature: valid, not suggested.
                  `${module}${role}Page`,
                  `${sing}${role}Page`,
                ]
              : [`${module}${role}Page`, `${sing}${role}Page`],
          ),
        ]
        if (!exported.some((name) => allowed.includes(name))) {
          const expected =
            module === sing ? allowed[0] : `${allowed[0]} (or ${allowed[1]})`
          report(
            'page-name',
            1,
            `${rest} should export ${expected}`,
            `Export ${expected} from modules/${module}/${rest}.`,
            'offset-list',
          )
        }
      } else if (!rest.includes('/')) {
        for (const match of stripped.matchAll(
          /^export\s+(?:function|const)\s+(\w+Page)\b/gm,
        )) {
          const target = targetPageFile(module, match[1])
          report(
            'page-name',
            lineOf(stripped, match.index),
            `${match[1]} is a page: put it in ${target}`,
            `Move ${match[1]} into modules/${module}/${target}.`,
            'offset-list',
          )
        }
      }
      // component-file
      const component = /^components\/(.+)$/.exec(rest)
      if (component) {
        const parts = component[1].split('/')
        if (parts.length === 1)
          report(
            'component-file',
            1,
            `components/${parts[0]}: move it to components/<Name>/<Name>.tsx`,
            `Move the file into modules/${module}/components/<Name>/<Name>.tsx.`,
          )
        else if (!/^[A-Z][A-Za-z0-9]*$/.test(parts[0]))
          report(
            'component-file',
            1,
            `components/${parts[0]}/: the folder is the component's PascalCase name`,
            `Rename modules/${module}/components/${parts[0]}/ to PascalCase.`,
          )
      }
    }
  }

  return { root: srcDir, files: files.length, problems, escapes }
}

export function formatCheck(result: CheckResult): string {
  const lines = result.problems.flatMap((p) => {
    const out = [`${p.file}:${p.line}  ${p.rule}  ${p.message}`]
    if (p.fix) {
      out.push(`  fix: ${p.fix}${p.recipe ? ` (recipe: ${p.recipe})` : ''}`)
    }
    return out
  })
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
