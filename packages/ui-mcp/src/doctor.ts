// `ui_doctor`: checks an app's @bonyad/ui setup on disk.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

export type Level = 'ok' | 'warn' | 'error'

export interface Finding {
  level: Level
  check: string
  message: string
}

const SKIP = new Set([
  'node_modules',
  'dist',
  '.tanstack',
  'storybook-static',
  'coverage',
])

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
    } else if (test(name)) out.push(full)
  }
  return out
}

const read = (path: string) => readFileSync(path, 'utf8')

export function doctor(appDir: string): Finding[] {
  const findings: Finding[] = []
  const add = (level: Level, check: string, message: string) =>
    findings.push({ level, check, message })
  const rel = (path: string) => relative(appDir, path)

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
    add(
      'error',
      'package',
      '@bonyad/ui is not a dependency: `pnpm add @bonyad/ui @tabler/icons-react`.',
    )
  if (!deps['@tabler/icons-react'])
    add(
      'warn',
      'package',
      "@tabler/icons-react is missing (Bonyad's icon library).",
    )
  if (!deps['@tailwindcss/vite'] && !deps['@tailwindcss/postcss'])
    add(
      'warn',
      'package',
      'No Tailwind 4 plugin (`@tailwindcss/vite`) in devDependencies.',
    )
  if (deps['lucide-react'])
    add(
      'warn',
      'package',
      'lucide-react is installed: Bonyad uses Tabler icons.',
    )

  // stylesheet
  const css = walk(join(appDir, 'src'), (name) => name.endsWith('.css'))
  const importing = css.filter((file) =>
    /@import\s+['"]@bonyad\/ui\/styles\.css['"]/.test(read(file)),
  )
  if (importing.length)
    add(
      'ok',
      'css',
      `@bonyad/ui/styles.css imported in ${importing.map(rel).join(', ')}`,
    )
  else
    add(
      'error',
      'css',
      'No `@import "@bonyad/ui/styles.css";` in src/**/*.css.',
    )
  for (const file of css) {
    if (/@import\s+['"]tailwindcss['"]/.test(read(file))) {
      add(
        'error',
        'css',
        `${rel(file)} imports tailwindcss: @bonyad/ui/styles.css already does; remove it.`,
      )
    }
    if (/@source\s+['"][^'"]*@bonyad\/ui/.test(read(file)))
      add('warn', 'css', `${rel(file)}: no @source is needed for @bonyad/ui.`)
  }

  // html
  const html = join(appDir, 'index.html')
  let htmlDir: 'rtl' | 'ltr' | undefined
  if (existsSync(html)) {
    const tag = /<html[^>]*>/i.exec(read(html))?.[0] ?? ''
    const dirMatch = /\bdir=["'](rtl|ltr)["']/i.exec(tag)
    if (dirMatch) {
      htmlDir = dirMatch[1]!.toLowerCase() as 'rtl' | 'ltr'
      add('ok', 'html', `<html dir="${htmlDir}">`)
    } else
      add(
        'error',
        'html',
        'index.html: set dir="rtl" or dir="ltr" on <html> (e.g. `<html lang="fa" dir="rtl">` or `<html lang="en" dir="ltr">`).',
      )
    if (!/\blang=["'][^"']+["']/.test(tag))
      add(
        'warn',
        'html',
        'index.html: set a lang attribute (e.g. lang="fa" or lang="en").',
      )
  } else
    add(
      'warn',
      'html',
      'No index.html: make sure the document sets dir="rtl" or dir="ltr".',
    )

  // source
  const sources = walk(
    join(appDir, 'src'),
    (name) => /\.(tsx?|jsx?)$/.test(name) && !name.endsWith('.d.ts'),
  )
  const all = sources.map((file) => [file, read(file)] as const)
  if (
    all.some(([, text]) => /\b(DirectionProvider|RavandProvider)\b/.test(text))
  ) {
    add('ok', 'providers', 'DirectionProvider (or RavandProvider) found')
    if (htmlDir) {
      const providerDirs = new Set<'rtl' | 'ltr'>()
      for (const [, text] of all) {
        for (const match of text.matchAll(
          /<(?:DirectionProvider|RavandProvider)\b[^>]*\bdirection=(?:\{["'](rtl|ltr)["']\}|["'](rtl|ltr)["'])/g,
        )) {
          providerDirs.add(
            (match[1] ?? match[2])!.toLowerCase() as 'rtl' | 'ltr',
          )
        }
      }
      if (providerDirs.size === 1) {
        const [providerDir] = providerDirs
        if (providerDir !== htmlDir) {
          add(
            'error',
            'providers',
            `<html dir="${htmlDir}"> disagrees with direction="${providerDir}" on DirectionProvider/RavandProvider.`,
          )
        }
      }
    }
  } else
    add(
      'error',
      'providers',
      'Wrap the app in `<DirectionProvider direction="rtl">` (or `"ltr"`) from @bonyad/ui/direction (Ravand: RavandProvider).',
    )

  const copied = all.filter(([file]) =>
    /[\\/]components[\\/]ui[\\/]/.test(file),
  )
  for (const [file, text] of all) {
    const name = rel(file)
    if (/from\s+['"]@bonyad\/ui['"]/.test(text))
      add(
        'error',
        'imports',
        `${name}: \`@bonyad/ui\` has no root export; import @bonyad/ui/<name>.`,
      )
    if (/from\s+['"]@bonyad\/ui\/(src|dist)\//.test(text))
      add(
        'error',
        'imports',
        `${name}: import @bonyad/ui/<name>, not its src/dist files.`,
      )
    if (/from\s+['"]lucide-react['"]/.test(text))
      add('error', 'icons', `${name}: lucide-react; use @tabler/icons-react.`)
    if (copied.some(([copy]) => copy === file)) continue
    if (
      /from\s+['"](class-variance-authority|clsx|tailwind-merge|@\/lib\/utils)['"]/.test(
        text,
      )
    ) {
      add('warn', 'class-utils', `${name}: use cn / tv from tailwind-variants.`)
    }
    const physical = text.match(
      /\b(?:ml|mr|pl|pr|left|right)-(?:\d|auto|px|\[)|\btext-(?:left|right)\b|\brounded-[lr]-/g,
    )
    if (physical)
      add(
        'warn',
        'rtl',
        `${name}: physical direction classes (${[...new Set(physical)].slice(0, 4).join(', ')}): use ms-/me-/ps-/pe-/start-/end-/text-start.`,
      )
    const colours = text.match(/#[0-9a-fA-F]{3,8}\b|\b(?:bg|text|border)-\[#/g)
    if (colours && /className|tv\(/.test(text))
      add(
        'warn',
        'theme',
        `${name}: raw colours (${colours.slice(0, 3).join(', ')}): use theme tokens.`,
      )
  }
  if (copied.length) {
    add(
      'warn',
      'copies',
      `Copied shadcn components (${copied.map(([file]) => rel(file)).join(', ')}): fine when deliberate; otherwise import @bonyad/ui/<name>.`,
    )
  }
  return findings
}

export function formatFindings(findings: Finding[]): string {
  const icon = { ok: '✓', warn: '!', error: '✗' }
  const errors = findings.filter((f) => f.level === 'error').length
  const warnings = findings.filter((f) => f.level === 'warn').length
  return [
    ...findings.map((f) => `${icon[f.level]} [${f.check}] ${f.message}`),
    '',
    `${errors} error(s), ${warnings} warning(s)`,
  ].join('\n')
}
