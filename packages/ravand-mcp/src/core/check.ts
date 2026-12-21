// `ravand check`: the app-structure rules of the Ravand guidelines, run on an app's `src/`.
import { existsSync } from 'node:fs'
import { join, posix } from 'node:path'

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
  | 'page-name'
  | 'component-file'
  | 'http-client'
  | 'icons'
  | 'class-utils'
  | 'escape-reason'

export const RULES: Record<RuleId, string> = {
  'package-subpath':
    'Packages are imported by subpath: @bonyad/ravand/<app|router|table|form|layouts|dialog>, @bonyad/ui/<name>.',
  'module-import':
    'Across modules import with @/modules/…; inside a module use relative paths.',
  'route-file':
    'Route files hold only route options: export Route, no hooks, no components, no fetching.',
  'page-name':
    'A page lives in modules/<Feature>/<Role>Page.tsx and is named <Feature><Role>Page.',
  'component-file':
    'A module component lives in components/<Name>/<Name>.tsx (helpers next to it in the same folder).',
  'http-client':
    'Only modules/<Feature>/api.ts calls the HTTP client (or fetch).',
  icons: 'Icons come from @tabler/icons-react.',
  'class-utils':
    'cn and tv come from tailwind-variants (no cva, clsx, tailwind-merge or @/lib/utils) outside copied components/ui.',
  'escape-reason': '`// ravand-escape:` needs a reason.',
}

export interface Problem {
  rule: RuleId
  file: string
  line: number
  message: string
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

/** `modules/Orders/...` → `Orders`. */
const moduleOf = (file: string) => /^modules\/([^/]+)\//.exec(file)?.[1]

export function check(srcDir: string, only?: string[]): CheckResult {
  const all = sourceFiles(srcDir)
  const files = only?.length
    ? all.filter((file) =>
        only.some(
          (wanted) =>
            file === wanted || file.startsWith(`${wanted.replace(/\/$/, '')}/`),
        ),
      )
    : all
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
        })
        return
      }
      escapes.push({ file, line: index + 1, reason })
      // Covers its own line and the next one.
      escaped.add(index + 1)
      escaped.add(index + 2)
    })
    const report = (rule: RuleId, line: number, message: string) => {
      if (!escaped.has(line)) problems.push({ rule, file, line, message })
    }

    const module = moduleOf(file)
    const isRoute = file.startsWith('routes/')
    const isApi =
      /^modules\/[^/]+\/api\.tsx?$/.test(file) ||
      file.startsWith('modules/API/')
    const isCopiedUi = file.startsWith('components/ui/')

    for (const statement of imports(text)) {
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
          )
        } else if (isRoute && !target.startsWith('routes/')) {
          report(
            'module-import',
            line,
            `"${specifier}": routes import modules with @/${target}`,
          )
        }
      } else if (module && specifier.startsWith(`@/modules/${module}/`)) {
        report(
          'module-import',
          line,
          `"${specifier}" is inside modules/${module}: use a relative path`,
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
          )
      }
      if (!isApi && /^(axios|ky|ofetch|redaxios)$/.test(specifier)) {
        report(
          'http-client',
          line,
          `"${specifier}": only api.ts / modules/API call the server`,
        )
      }
      // icons, class utils
      if (/^lucide-react/.test(specifier))
        report('icons', line, '"lucide-react": use @tabler/icons-react')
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
        )
      }
    }

    if (!isApi) {
      for (const match of text.matchAll(/(?<![\w.])fetch\s*\(/g)) {
        report(
          'http-client',
          lineOf(text, match.index),
          'fetch(): call the API from modules/<Feature>/api.ts',
        )
      }
    }

    if (isRoute) {
      for (const match of text.matchAll(
        /^export\s+(?:const|function|let|class)\s+(\w+)/gm,
      )) {
        if (match[1] !== 'Route')
          report(
            'route-file',
            lineOf(text, match.index),
            `exports ${match[1]}: a route file exports only Route`,
          )
      }
      for (const match of text.matchAll(/^export\s+(?:default|\{)/gm)) {
        report(
          'route-file',
          lineOf(text, match.index),
          'a route file exports only Route',
        )
      }
      for (const match of text.matchAll(/(?<![\w.])(use[A-Z]\w*)\s*\(/g)) {
        report(
          'route-file',
          lineOf(text, match.index),
          `${match[1]}(): hooks belong in the page (modules/…)`,
        )
      }
      for (const match of text.matchAll(/^(?:async\s+)?function\s+(\w+)/gm)) {
        report(
          'route-file',
          lineOf(text, match.index),
          `function ${match[1]}: move it to the module`,
        )
      }
      for (const match of text.matchAll(
        /^const\s+([A-Z]\w*)\s*=\s*(?:\([^)]*\)|\w+)\s*=>/gm,
      )) {
        report(
          'route-file',
          lineOf(text, match.index),
          `component ${match[1]}: move it to the module`,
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
          ...text.matchAll(/^export\s+(?:function|const)\s+(\w+Page)\b/gm),
        ].map((m) => m[1])
        const allowed = [
          `${module}${role}Page`,
          `${singular(module)}${role}Page`,
        ]
        if (!exported.some((name) => allowed.includes(name))) {
          report(
            'page-name',
            1,
            `${rest} should export ${allowed[0]}${allowed[1] !== allowed[0] ? ` (or ${allowed[1]})` : ''}`,
          )
        }
      } else if (!rest.includes('/')) {
        for (const match of text.matchAll(
          /^export\s+function\s+(\w+Page)\b/gm,
        )) {
          report(
            'page-name',
            lineOf(text, match.index),
            `${match[1]} is a page: put it in <Role>Page.tsx`,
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
          )
        else if (!/^[A-Z][A-Za-z0-9]*$/.test(parts[0]))
          report(
            'component-file',
            1,
            `components/${parts[0]}/: the folder is the component's PascalCase name`,
          )
      }
    }
  }

  return { root: srcDir, files: files.length, problems, escapes }
}

export function formatCheck(result: CheckResult): string {
  const lines = result.problems.map(
    (p) => `${p.file}:${p.line}  ${p.rule}  ${p.message}`,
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
  return dir
}
