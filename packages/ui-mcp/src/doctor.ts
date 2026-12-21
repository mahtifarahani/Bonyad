// `ui_doctor`: checks an app's @bonyad/ui setup on disk.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'

import { knowledge } from './knowledge.js'
import {
  lineAt,
  lintUiSource,
  stripComments,
  stripCssComments,
} from './lint.js'

export type Level = 'ok' | 'warn' | 'error'

export interface Finding {
  level: Level
  check: string
  message: string
  /** Relative to the app folder. */
  file?: string
  line?: number
  fix?: string
}

export interface DoctorOptions {
  /** Lint only these source files (relative to the app folder, or absolute). Setup checks still run. */
  files?: string[]
}

// Matches ravand-mcp's `sourceFiles`: generated files, mocks and tests are not the app's code.
const SKIP = new Set([
  'node_modules',
  'dist',
  '.tanstack',
  'storybook-static',
  'coverage',
  'mocks',
  'test',
  '__tests__',
])
const SKIP_FILE = /\.(?:test|spec|stories)\.[cm]?[jt]sx?$|\.gen\.ts$|\.d\.ts$/

function walk(
  dir: string,
  test: (name: string) => boolean,
  out: string[] = [],
): string[] {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      if (!SKIP.has(name) && !name.startsWith('.')) walk(full, test, out)
    } else if (test(name) && !SKIP_FILE.test(name)) out.push(full)
  }
  return out
}

const read = (path: string) => readFileSync(path, 'utf8')
const toPosix = (path: string) => path.split(sep).join('/')

/** Every `@bonyad/ui/<subpath>` the knowledge base knows, or undefined when it is not built. */
function validComponents(): ReadonlySet<string> | undefined {
  try {
    return new Set(
      knowledge().components.map((c) =>
        c.importPath.startsWith('@bonyad/ui/')
          ? c.importPath.slice('@bonyad/ui/'.length)
          : c.name,
      ),
    )
  } catch {
    return undefined
  }
}

type Dir = 'rtl' | 'ltr'
interface Provider {
  name: 'DirectionProvider' | 'RavandProvider'
  dir: Dir | undefined // undefined: set from an expression
  explicit: boolean
  file: string
  line: number
}

/** The text of a JSX opening tag starting at `start`, up to its `>` outside braces. */
function openingTag(code: string, start: number): string {
  let depth = 0
  for (let i = start; i < code.length; i++) {
    const c = code[i]
    if (c === '{') depth++
    else if (c === '}') depth--
    else if (c === '>' && depth === 0) return code.slice(start, i + 1)
  }
  return code.slice(start)
}

function providers(file: string, code: string): Provider[] {
  const out: Provider[] = []
  for (const m of code.matchAll(/<(DirectionProvider|RavandProvider)\b/g)) {
    const name = m[1] as Provider['name']
    const attr = name === 'RavandProvider' ? 'dir' : 'direction'
    const tag = openingTag(code, m.index)
    const value = new RegExp(
      `\\s${attr}=(?:\\{\\s*["'](rtl|ltr)["']\\s*\\}|["'](rtl|ltr)["']|(\\{))`,
    ).exec(tag)
    out.push({
      name,
      // RavandProvider defaults to rtl, shadcn's DirectionProvider to ltr.
      dir: value
        ? value[3]
          ? undefined
          : ((value[1] ?? value[2]) as Dir)
        : name === 'RavandProvider'
          ? 'rtl'
          : 'ltr',
      explicit: Boolean(value),
      file,
      line: lineAt(code, m.index),
    })
  }
  return out
}

const describeProvider = (p: Provider) =>
  p.name === 'RavandProvider'
    ? p.explicit
      ? `<RavandProvider dir="${p.dir}">`
      : '<RavandProvider> (dir defaults to "rtl")'
    : p.explicit
      ? `<DirectionProvider direction="${p.dir}">`
      : '<DirectionProvider> (direction defaults to "ltr")'

const providerFix = (p: Provider, dir: Dir) =>
  p.name === 'RavandProvider'
    ? `Set <RavandProvider dir="${dir}">, or change <html dir> to match.`
    : `Set <DirectionProvider direction="${dir}">, or change <html dir> to match.`

export function doctor(appDir: string, options: DoctorOptions = {}): Finding[] {
  const findings: Finding[] = []
  const add = (
    level: Level,
    check: string,
    message: string,
    at: Pick<Finding, 'file' | 'line' | 'fix'> = {},
  ) => findings.push({ level, check, message, ...at })
  const rel = (path: string) => toPosix(relative(appDir, path))

  // package.json
  const pkgPath = join(appDir, 'package.json')
  if (!existsSync(pkgPath)) {
    add(
      'error',
      'package',
      `No package.json in ${appDir}: pass the app's folder.`,
    )
    return findings
  }
  const pkg = JSON.parse(read(pkgPath)) as Record<
    string,
    Record<string, string> | undefined
  >
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  if (deps['@bonyad/ui'])
    add('ok', 'package', `@bonyad/ui ${deps['@bonyad/ui']}`)
  else
    add('error', 'package', '@bonyad/ui is not a dependency.', {
      file: 'package.json',
      fix: '`pnpm add @bonyad/ui @tabler/icons-react`',
    })
  if (!deps['@tabler/icons-react'])
    add(
      'warn',
      'package',
      "@tabler/icons-react is missing (Bonyad's icon library).",
      { file: 'package.json', fix: '`pnpm add @tabler/icons-react`' },
    )
  if (!deps['@tailwindcss/vite'] && !deps['@tailwindcss/postcss'])
    add('warn', 'package', 'No Tailwind 4 plugin in devDependencies.', {
      file: 'package.json',
      fix: '`pnpm add -D @tailwindcss/vite tailwindcss`',
    })
  if (deps['lucide-react'])
    add(
      'warn',
      'package',
      'lucide-react is installed: Bonyad uses Tabler icons.',
      { file: 'package.json', fix: '`pnpm remove lucide-react`' },
    )

  // stylesheet
  const css = walk(join(appDir, 'src'), (name) => name.endsWith('.css')).map(
    (file) => [file, stripCssComments(read(file))] as const,
  )
  const importing = css.filter(([, text]) =>
    /@import\s+['"]@bonyad\/ui\/styles\.css['"]/.test(text),
  )
  if (importing.length)
    add(
      'ok',
      'css',
      `@bonyad/ui/styles.css imported in ${importing.map(([file]) => rel(file)).join(', ')}`,
    )
  else
    add(
      'error',
      'css',
      'No `@import "@bonyad/ui/styles.css";` in src/**/*.css.',
      {
        fix: 'Add `@import "@bonyad/ui/styles.css";` to the app stylesheet (e.g. src/index.css).',
      },
    )
  for (const [file, text] of css) {
    const tailwind = /@import\s+['"]tailwindcss['"]/.exec(text)
    if (tailwind)
      add(
        'error',
        'css',
        'imports tailwindcss: @bonyad/ui/styles.css already does.',
        {
          file: rel(file),
          line: lineAt(text, tailwind.index),
          fix: 'Remove `@import "tailwindcss";`.',
        },
      )
    const source = /@source\s+['"][^'"]*@bonyad\/ui/.exec(text)
    if (source)
      add('warn', 'css', 'no @source is needed for @bonyad/ui.', {
        file: rel(file),
        line: lineAt(text, source.index),
        fix: 'Remove the @source line.',
      })
  }

  // html
  const html = join(appDir, 'index.html')
  let htmlDir: Dir | undefined
  if (existsSync(html)) {
    const text = read(html).replace(/<!--[\s\S]*?-->/g, (c) =>
      c.replace(/[^\n]/g, ' '),
    )
    const found = /<html[^>]*>/i.exec(text)
    const tag = found?.[0] ?? ''
    const at = {
      file: 'index.html',
      line: found ? lineAt(text, found.index) : 1,
    }
    const dirMatch = /\bdir=["'](rtl|ltr)["']/i.exec(tag)
    if (dirMatch) {
      htmlDir = dirMatch[1]!.toLowerCase() as Dir
      add('ok', 'html', `<html dir="${htmlDir}">`)
    } else
      add('error', 'html', 'set dir="rtl" or dir="ltr" on <html>.', {
        ...at,
        fix: '`<html lang="fa" dir="rtl">` or `<html lang="en" dir="ltr">`',
      })
    if (!/\blang=["'][^"']+["']/.test(tag))
      add('warn', 'html', 'set a lang attribute on <html>.', {
        ...at,
        fix: 'lang="fa" or lang="en"',
      })
  } else
    add(
      'warn',
      'html',
      'No index.html: make sure the document sets dir="rtl" or dir="ltr".',
    )

  // source
  const sources = walk(join(appDir, 'src'), (name) =>
    /\.[cm]?[jt]sx?$/.test(name),
  )
  const all = sources.map((file) => [file, stripComments(read(file))] as const)
  const found = all.flatMap(([file, code]) => providers(rel(file), code))
  if (found.length) {
    add('ok', 'providers', 'DirectionProvider (or RavandProvider) found')
    const known = found.filter((p) => p.dir)
    if (htmlDir && known.length) {
      // No provider agrees with <html dir>: the app's direction is wrong. One that disagrees next
      // to one that agrees is a deliberate region (e.g. an LTR chart), worth a look only.
      const level: Level = known.some((p) => p.dir === htmlDir)
        ? 'warn'
        : 'error'
      for (const provider of known.filter((p) => p.dir !== htmlDir))
        add(
          level,
          'providers',
          `<html dir="${htmlDir}"> disagrees with ${describeProvider(provider)}.`,
          {
            file: provider.file,
            line: provider.line,
            fix: providerFix(provider, htmlDir),
          },
        )
    }
  } else
    add('error', 'providers', 'No DirectionProvider or RavandProvider.', {
      fix: 'Wrap the app in `<DirectionProvider direction="rtl">` (or `"ltr"`) from @bonyad/ui/direction (Ravand: `<RavandProvider dir="rtl">`).',
    })

  const only = options.files?.map((file) =>
    isAbsolute(file) ? resolve(file) : resolve(appDir, file),
  )
  const isCopy = (file: string) => /[\\/]components[\\/]ui[\\/]/.test(file)
  const valid = validComponents()
  for (const file of sources) {
    if (only && !only.includes(resolve(file))) continue
    for (const issue of lintUiSource(rel(file), read(file), {
      validComponents: valid,
      isCopiedUi: isCopy(file),
    }))
      findings.push(issue)
  }
  const copied = sources.filter(isCopy)
  if (copied.length)
    add(
      'warn',
      'copies',
      `Copied shadcn components (${copied.map(rel).join(', ')}): fine when deliberate.`,
      { fix: 'Import @bonyad/ui/<name> instead of a local copy.' },
    )
  return findings
}

export function formatFindings(findings: Finding[]): string {
  const icon = { ok: '✓', warn: '!', error: '✗' }
  const errors = findings.filter((f) => f.level === 'error').length
  const warnings = findings.filter((f) => f.level === 'warn').length
  return [
    ...findings.flatMap((f) => {
      const where = f.file ? `${f.file}${f.line ? `:${f.line}` : ''}: ` : ''
      const head = `${icon[f.level]} [${f.check}] ${where}${f.message}`
      return f.fix ? [head, `    fix: ${f.fix}`] : [head]
    }),
    '',
    `${errors} error(s), ${warnings} warning(s)`,
  ].join('\n')
}
