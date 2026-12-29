// `ui_doctor`: checks an app's @bonyad/ui setup on disk.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

import { unknownUiExports } from './exports.js'
import { closestIcons, installedIcons, unknownIcons } from './icons.js'
import { knowledge } from './knowledge.js'
import {
  lineAt,
  lintUiSource,
  stripComments,
  stripCssComments,
} from './lint.js'
import { inPackageManager, packageManager } from './package-manager.js'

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
  /**
   * The source folder (relative to the app folder, or absolute), e.g. `app` for React Router or
   * Next.js. Default: `src`, else `app`.
   */
  srcDir?: string
}

/** The app's source folder: `srcDir` when given, else `src`, else `app`; undefined when none exists. */
export function resolveSrcDir(
  appDir: string,
  srcDir?: string,
): string | undefined {
  if (srcDir !== undefined) {
    const dir = resolve(appDir, srcDir)
    return isDir(dir) ? dir : undefined
  }
  return ['src', 'app'].map((name) => join(appDir, name)).find(isDir)
}

const isDir = (path: string) => existsSync(path) && statSync(path).isDirectory()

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

const isScript = (name: string) => /\.[cm]?[jt]sx?$/.test(name)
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

const RTL_SCRIPTS = new Set(
  'Adlm Arab Hebr Mand Nkoo Rohg Samr Syrc Thaa'.split(' '),
)

function localeInfo(tag: string): { language: string; dir: Dir } | undefined {
  try {
    const { language, script } = new Intl.Locale(tag).maximize()
    return {
      language: language.toLowerCase(),
      dir: script && RTL_SCRIPTS.has(script) ? 'rtl' : 'ltr',
    }
  } catch {
    return undefined
  }
}

const suggestedLocale = (htmlLang: string) =>
  htmlLang.toLowerCase() === 'fa'
    ? 'fa-IR'
    : htmlLang.toLowerCase() === 'en'
      ? 'en-US'
      : htmlLang

type PropValue =
  | { kind: 'literal'; value: string }
  | { kind: 'expr' }
  | undefined

function jsxProp(tag: string, prop: string): PropValue {
  const match = new RegExp(
    `\\s${prop}=(?:\\{\\s*(?:"([^"]*)"|'([^']*)')\\s*\\}|"([^"]*)"|'([^']*)'|(\\{))`,
  ).exec(tag)
  if (!match) return undefined
  if (match[5]) return { kind: 'expr' }
  return {
    kind: 'literal',
    value: (match[1] ?? match[2] ?? match[3] ?? match[4])!,
  }
}

interface Provider {
  name: 'DirectionProvider' | 'RavandProvider'
  dir: Dir | undefined // undefined: set from an expression (or invalid locale)
  explicit: boolean
  /** For RavandProvider: literal locale that determined `dir` when `dir` was omitted. */
  locale?: string
  /** A DirectionProvider given `dir` (not a prop: it renders "ltr"): the value, or `{…}`. */
  misnamed?: string
  file: string
  line: number
}

interface LocaleEntry {
  name: 'LocaleProvider' | 'RavandProvider'
  /** Literal locale tag when given, undefined when omitted or dynamic. */
  locale: string | undefined
  /** Primary language subtag ('en' when omitted, undefined when dynamic or invalid). */
  language: string | undefined
  dynamic: boolean
  explicit: boolean
  hasStrings: boolean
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
    const tag = openingTag(code, m.index)
    const line = lineAt(code, m.index)
    if (name === 'RavandProvider') {
      const dirProp = jsxProp(tag, 'dir')
      const localeProp = jsxProp(tag, 'locale')
      if (dirProp) {
        out.push({
          name,
          dir:
            dirProp.kind === 'literal' &&
            (dirProp.value === 'rtl' || dirProp.value === 'ltr')
              ? dirProp.value
              : undefined,
          explicit: true,
          file,
          line,
        })
      } else if (localeProp) {
        out.push({
          name,
          dir:
            localeProp.kind === 'literal'
              ? localeInfo(localeProp.value)?.dir
              : undefined,
          explicit: false,
          ...(localeProp.kind === 'literal'
            ? { locale: localeProp.value }
            : {}),
          file,
          line,
        })
      } else {
        // RavandProvider defaults to locale="en-US", so dir defaults to "ltr".
        out.push({
          name,
          dir: 'ltr',
          explicit: false,
          file,
          line,
        })
      }
      continue
    }
    const attribute = (prop: string) =>
      new RegExp(
        `\\s${prop}=(?:\\{\\s*["'](rtl|ltr)["']\\s*\\}|["'](rtl|ltr)["']|(\\{))`,
      ).exec(tag)
    const value = attribute('direction')
    const misnamed = !value && attribute('dir')
    if (misnamed) {
      const given = misnamed[3] ? '{…}' : (misnamed[1] ?? misnamed[2])!
      out.push({
        name,
        dir: 'ltr',
        // `dir="ltr"` still renders the "ltr" it asks for: a deliberate region.
        explicit: given === 'ltr',
        misnamed: given,
        file,
        line,
      })
      continue
    }
    out.push({
      name,
      // shadcn's DirectionProvider defaults to ltr.
      dir: value
        ? value[3]
          ? undefined
          : ((value[1] ?? value[2]) as Dir)
        : 'ltr',
      explicit: Boolean(value),
      file,
      line,
    })
  }
  return out
}

function localeProviders(file: string, code: string): LocaleEntry[] {
  const out: LocaleEntry[] = []
  for (const m of code.matchAll(/<(LocaleProvider|RavandProvider)\b/g)) {
    const name = m[1] as LocaleEntry['name']
    const tag = openingTag(code, m.index)
    const localeProp = jsxProp(tag, 'locale')
    const hasStrings = /\sstrings=/.test(tag)
    out.push({
      name,
      locale: localeProp?.kind === 'literal' ? localeProp.value : undefined,
      language:
        localeProp?.kind === 'expr'
          ? undefined
          : localeProp?.kind === 'literal'
            ? localeInfo(localeProp.value)?.language
            : 'en',
      dynamic: localeProp?.kind === 'expr',
      explicit: localeProp !== undefined,
      hasStrings,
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
      : p.locale
        ? `<RavandProvider locale="${p.locale}"> (dir defaults to "${p.dir}")`
        : '<RavandProvider> (defaults to locale="en-US", dir="ltr")'
    : p.misnamed
      ? `<DirectionProvider dir=${p.misnamed === '{…}' ? p.misnamed : `"${p.misnamed}"`}>`
      : p.explicit
        ? `<DirectionProvider direction="${p.dir}">`
        : '<DirectionProvider> (direction defaults to "ltr")'

const describeLocale = (p: LocaleEntry) =>
  p.explicit
    ? `<${p.name} locale="${p.locale}">`
    : `<${p.name}> (locale defaults to "en-US")`

const providerFix = (p: Provider, dir: Dir) =>
  p.name === 'RavandProvider'
    ? !p.explicit && !p.locale && dir === 'rtl'
      ? 'Set <RavandProvider locale="fa-IR"> (or dir="rtl"), or change <html dir> to match.'
      : `Set <RavandProvider dir="${dir}">, or change <html dir> to match.`
    : `Set <DirectionProvider direction="${dir}">, or change <html dir> to match.`

/** The first `import '@bonyad/ui/styles.css'` in a .ts/.tsx file, where it does not belong. */
function scriptImport(sources: (readonly [string, string])[]) {
  for (const [file, code] of sources) {
    const found = /\bimport\s+['"]@bonyad\/ui\/styles\.css['"]/.exec(code)
    if (found) return { file, line: lineAt(code, found.index) }
  }
  return undefined
}

export function doctor(appDir: string, options: DoctorOptions = {}): Finding[] {
  const findings: Finding[] = []
  const manager = packageManager(appDir)
  const add = (
    level: Level,
    check: string,
    message: string,
    at: Pick<Finding, 'file' | 'line' | 'fix'> = {},
  ) =>
    findings.push({
      level,
      check,
      message,
      ...at,
      ...(at.fix && { fix: inPackageManager(at.fix, manager) }),
    })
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
      fix: '`pnpm add @bonyad/ui @tabler/icons-react tailwind-variants`',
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

  // source folder
  const srcRoot = resolveSrcDir(appDir, options.srcDir)
  if (!srcRoot) {
    add(
      'error',
      'source',
      options.srcDir !== undefined
        ? `srcDir "${options.srcDir}" is not a folder in ${appDir}.`
        : `No src/ or app/ folder in ${appDir}.`,
      {
        fix: 'Pass the source folder: srcDir (CLI: `bonyad-ui doctor --src-dir <dir>`).',
      },
    )
    return findings
  }
  const srcName = rel(srcRoot) || '.'
  add('ok', 'source', `checking ${srcName}/`)

  const sources = walk(srcRoot, isScript)
  const all = sources.map((file) => [file, stripComments(read(file))] as const)

  // Libraries behind a component that its examples import: @bonyad/ui's own copy is out of reach
  // with pnpm, and with npm only there by luck.
  for (const name of [
    '@tanstack/charts',
    'sonner',
    'date-fns',
    'react-day-picker',
  ]) {
    if (deps[name]) continue
    const used = all.find(([, code]) =>
      new RegExp(`\\bfrom\\s*['"]${name}(?:/[^'"]*)?['"]`).test(code),
    )
    if (used)
      add('warn', 'package', `${name} is imported but is not a dependency.`, {
        file: rel(used[0]),
        fix: `\`pnpm add ${name}\``,
      })
  }

  // stylesheet
  const css = walk(srcRoot, (name) => name.endsWith('.css')).map(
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
  else {
    const inScript = scriptImport(all)
    const sheet =
      css.map(([file]) => file).find((file) => !file.endsWith('.module.css')) ??
      join(srcRoot, 'index.css')
    if (inScript) {
      const from = toPosix(relative(dirname(inScript.file), sheet))
      const specifier = from.startsWith('.') ? from : `./${from}`
      add(
        'error',
        'css',
        '@bonyad/ui/styles.css is imported in a script: import it in a .css file.',
        {
          file: rel(inScript.file),
          line: inScript.line,
          fix: `${css.some(([file]) => file === sheet) ? 'Start' : 'Create'} ${rel(sheet)} with \`@import "@bonyad/ui/styles.css";\`, and replace this line with \`import '${specifier}'\` (once).`,
        },
      )
    } else
      add(
        'error',
        'css',
        `No \`@import "@bonyad/ui/styles.css";\` in ${srcName}/**/*.css.`,
        {
          fix: `Start ${rel(sheet)} with \`@import "@bonyad/ui/styles.css";\`, and import that file in the app's entry.`,
        },
      )
  }
  // Ravand's classes are only generated through its own stylesheet; without it dialogs, for example,
  // have no height limit and nothing else reports it.
  if (
    deps['@bonyad/ravand'] &&
    !css.some(([, text]) =>
      /@import\s+['"]@bonyad\/ravand\/styles\.css['"]/.test(text),
    )
  )
    add(
      'error',
      'css',
      `@bonyad/ravand is installed, but no stylesheet in ${srcName}/ imports its styles: classes used inside Ravand are missing.`,
      {
        ...(importing[0] && { file: rel(importing[0][0]) }),
        fix: 'Add `@import "@bonyad/ravand/styles.css";` after `@import "@bonyad/ui/styles.css";`.',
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

  // html: index.html, or the <html> a root component renders (React Router's root.tsx,
  // Next.js's layout.tsx).
  const htmlFile = join(appDir, 'index.html')
  const htmlTag = existsSync(htmlFile)
    ? (() => {
        const text = read(htmlFile).replace(/<!--[\s\S]*?-->/g, (c) =>
          c.replace(/[^\n]/g, ' '),
        )
        const found = /<html\b[^>]*>/i.exec(text)
        return {
          tag: found?.[0] ?? '',
          file: 'index.html',
          line: found ? lineAt(text, found.index) : 1,
        }
      })()
    : all
        .map(([file, code]) => {
          const found = /<html\b/.exec(code)
          return (
            found && {
              tag: openingTag(code, found.index),
              file: rel(file),
              line: lineAt(code, found.index),
            }
          )
        })
        .find((tag) => tag !== null)
  let htmlDir: Dir | undefined
  let htmlLang: string | undefined
  if (htmlTag) {
    const at = { file: htmlTag.file, line: htmlTag.line }
    const dirMatch =
      /\sdir=(?:["'](rtl|ltr)["']|\{\s*["'](rtl|ltr)["']\s*\}|(\{))/i.exec(
        htmlTag.tag,
      )
    if (dirMatch?.[3]) add('ok', 'html', `<html dir={…}> in ${htmlTag.file}`)
    else if (dirMatch) {
      htmlDir = (dirMatch[1] ?? dirMatch[2])!.toLowerCase() as Dir
      add('ok', 'html', `<html dir="${htmlDir}"> in ${htmlTag.file}`)
    } else
      add('error', 'html', 'set dir="rtl" or dir="ltr" on <html>.', {
        ...at,
        fix: '`<html lang="fa" dir="rtl">` or `<html lang="en" dir="ltr">`',
      })
    const langMatch =
      /\slang=(?:"([^"]+)"|'([^']+)'|\{\s*(?:"([^"]+)"|'([^']+)')\s*\}|(\{))/i.exec(
        htmlTag.tag,
      )
    if (langMatch?.[5]) {
      // Dynamic <html lang={…}>: do not flag.
    } else if (langMatch) {
      htmlLang = (langMatch[1] ?? langMatch[2] ?? langMatch[3] ?? langMatch[4])!
    } else
      add('warn', 'html', 'set a lang attribute on <html>.', {
        ...at,
        fix: 'lang="fa", lang="en", or any BCP 47 tag',
      })
  } else
    add(
      'warn',
      'html',
      'No index.html or <html> element: make sure the document sets dir="rtl" or dir="ltr".',
    )

  // providers (direction)
  const found = all.flatMap(([file, code]) => providers(rel(file), code))
  if (found.length) {
    add('ok', 'providers', 'DirectionProvider (or RavandProvider) found')
    for (const provider of found)
      if (provider.misnamed && provider.misnamed !== 'ltr')
        add(
          'warn',
          'providers',
          `DirectionProvider takes direction, not dir: ${describeProvider(provider)} renders "ltr".`,
          {
            file: provider.file,
            line: provider.line,
            fix: `<DirectionProvider direction=${provider.misnamed === '{…}' ? '{…}' : `"${provider.misnamed}"`}>`,
          },
        )
    // A provider set from an expression may well follow <html dir>.
    if (htmlDir && found.some((p) => p.dir !== htmlDir)) {
      const agreeing = found.some((p) => p.dir === htmlDir || !p.dir)
      const disagreeing = found.filter(
        (p) =>
          p.dir && p.dir !== htmlDir && (!p.misnamed || p.misnamed === 'ltr'),
      )
      for (const provider of disagreeing) {
        const where = { file: provider.file, line: provider.line }
        // Beside a provider that follows <html dir>, an explicit DirectionProvider scopes a
        // deliberate region (an LTR code block, JSON viewer or chart in an RTL app).
        if (
          agreeing &&
          provider.name === 'DirectionProvider' &&
          provider.explicit
        )
          add(
            'ok',
            'providers',
            `${describeProvider(provider)} scopes a ${provider.dir} region`,
            where,
          )
        // Without one, the app's direction is wrong; RavandProvider is always the app root; and
        // a DirectionProvider left at its "ltr" default is likely an oversight.
        else
          add(
            agreeing && provider.name === 'DirectionProvider'
              ? 'warn'
              : 'error',
            'providers',
            `<html dir="${htmlDir}"> disagrees with ${describeProvider(provider)}.`,
            {
              ...where,
              fix:
                agreeing && provider.name === 'DirectionProvider'
                  ? `For a deliberate ${provider.dir} region, set direction="${provider.dir}" explicitly; otherwise set direction="${htmlDir}".`
                  : providerFix(provider, htmlDir),
            },
          )
      }
    }
  } else
    add('error', 'providers', 'No DirectionProvider or RavandProvider.', {
      fix: 'Wrap the app in `<DirectionProvider direction="rtl">` (or `"ltr"`) from @bonyad/ui/direction (Ravand: `<RavandProvider locale="fa-IR">` or `<RavandProvider>`).',
    })

  // providers (locale / language)
  const foundLocales = all.flatMap(([file, code]) =>
    localeProviders(rel(file), code),
  )
  for (const provider of foundLocales) {
    if (
      provider.explicit &&
      !provider.dynamic &&
      provider.language &&
      provider.language !== 'fa' &&
      provider.language !== 'en' &&
      !provider.hasStrings
    )
      add(
        'warn',
        'providers',
        `${describeLocale(provider)} has no strings prop: the components' own texts stay English.`,
        {
          file: provider.file,
          line: provider.line,
          fix:
            provider.name === 'RavandProvider'
              ? "Pass `strings={{ save: '…', … }}` and `uiStrings={{ Close: '…', … }}` to translate Ravand and UI component texts."
              : "Pass `strings={{ Close: '…', … }}` (see `UiStrings` from @bonyad/ui/lib/ui-strings).",
        },
      )
  }
  const htmlLanguage = htmlLang ? localeInfo(htmlLang)?.language : undefined
  if (htmlLang && htmlLanguage) {
    if (!foundLocales.length) {
      if (htmlLanguage !== 'en') {
        const wanted = suggestedLocale(htmlLang)
        add(
          'error',
          'providers',
          `<html lang="${htmlLang}"> has no LocaleProvider (components default to "en-US").`,
          {
            file: htmlTag!.file,
            line: htmlTag!.line,
            fix:
              htmlLanguage === 'fa'
                ? `Wrap the app in \`<LocaleProvider locale="${wanted}">\` from @bonyad/ui/locale (Ravand: \`<RavandProvider locale="${wanted}">\`).`
                : `Wrap the app in \`<LocaleProvider locale="${wanted}" strings={{ … }}>\` from @bonyad/ui/locale (Ravand: \`<RavandProvider locale="${wanted}" strings={{ … }}>\`).`,
          },
        )
      }
    } else {
      const agreeing = foundLocales.some(
        (p) => p.dynamic || p.language === htmlLanguage,
      )
      const disagreeing = foundLocales.filter(
        (p) => !p.dynamic && p.language && p.language !== htmlLanguage,
      )
      for (const provider of disagreeing) {
        // Nested `<LocaleProvider currency="…">` inherits the outer locale.
        if (
          agreeing &&
          provider.name === 'LocaleProvider' &&
          !provider.explicit
        )
          continue
        const where = { file: provider.file, line: provider.line }
        if (agreeing && provider.name === 'LocaleProvider' && provider.explicit)
          add(
            'ok',
            'providers',
            `${describeLocale(provider)} scopes a ${provider.locale} region`,
            where,
          )
        else {
          const wanted = suggestedLocale(htmlLang)
          add(
            'error',
            'providers',
            `<html lang="${htmlLang}"> disagrees with ${describeLocale(provider)}.`,
            {
              ...where,
              fix:
                provider.name === 'RavandProvider'
                  ? `Set <RavandProvider locale="${wanted}">, or change <html lang> to match.`
                  : `Set <LocaleProvider locale="${wanted}">, or change <html lang> to match.`,
            },
          )
        }
      }
    }
  }

  const only = options.files?.map((file) =>
    isAbsolute(file) ? resolve(file) : resolve(appDir, file),
  )
  // Only fa texts: an Arabic panel's digits depend on its region.
  const language = htmlLanguage ?? foundLocales[0]?.language
  const persianDigits =
    !language || !['ar', 'ckb', 'ur', 'ps', 'ug'].includes(language)
  const isCopy = (file: string) => /[\\/]components[\\/]ui[\\/]/.test(file)
  const valid = validComponents()
  const icons = installedIcons(appDir)
  for (const file of sources) {
    if (only && !only.includes(resolve(file))) continue
    for (const issue of lintUiSource(rel(file), read(file), {
      validComponents: valid,
      isCopiedUi: isCopy(file),
      persianDigits,
    }))
      findings.push(issue)
    const code = stripComments(read(file))
    for (const { name, index, from, fix } of unknownUiExports(appDir, code))
      add(
        'error',
        'exports',
        `${from} has no ${name}, so the app does not build.`,
        { file: rel(file), line: lineAt(code, index), fix },
      )
    if (!icons) continue
    for (const { name, index } of unknownIcons(code, icons)) {
      const close = closestIcons(name, icons)
      add(
        'error',
        'icons',
        `@tabler/icons-react has no ${name}, so the app does not build.`,
        {
          file: rel(file),
          line: lineAt(code, index),
          fix: close.length
            ? `Use one that exists, e.g. ${close.join(', ')}.`
            : 'Pick a name from https://tabler.io/icons.',
        },
      )
    }
  }
  // Mock data is shown as it is, so its texts count; the rest of a mock isn't the app's code.
  if (persianDigits)
    for (const file of walk(join(srcRoot, 'mocks'), isScript)) {
      if (only && !only.includes(resolve(file))) continue
      findings.push(
        ...lintUiSource(rel(file), read(file), { persianDigits }).filter(
          ({ check }) => check === 'digits',
        ),
      )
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
