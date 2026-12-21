import type { Source } from './provenance.ts'

import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { check } from '@bonyad/ravand-mcp/core'

import { listDemoFiles } from '../demo-files.ts'
import { unknownIcons } from './icons.ts'
import { lintCopy, lintUi } from './lint-copy.ts'
import { lintProvenance } from './provenance.ts'

// Bonyad's house rules (AGENTS.md, docs/styling-guidelines.md) for what demos write.
// Only in code (a string, an arbitrary value, an argument), never in copy such as '#123 order'.
const HEX = /(?<=['"`[(,:]\s*)#[0-9a-fA-F]{3,8}\b/g
const COLOUR_FUNCTION = /\b(?:rgb|hsl|oklch|oklab)a?\([^)]*\)/g
// Tailwind palette colours (bg-red-500, text-emerald-600/80…): brand colours live only in theme.css.
const PALETTE_CLASS =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-\d{2,3})?\b/g
// There are no status tokens: use Badge variants.
const STATUS_TOKEN =
  /\b(?:bg|text|border)-(?:success|warning|info|danger)(?:-foreground)?\b/g
// RTL first: logical classes only.
const PHYSICAL_CLASS =
  /(?<![\w-])-?(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-(?:\d|px|auto|full|\[)|(?<![\w-])text-(?:left|right)\b/g
const PHYSICAL_HINT: Record<string, string> = {
  ml: 'ms',
  mr: 'me',
  pl: 'ps',
  pr: 'pe',
  left: 'start',
  right: 'end',
  'border-l': 'border-s',
  'border-r': 'border-e',
  'text-left': 'text-start',
  'text-right': 'text-end',
}

const lineAt = (source: string, index: number) =>
  source.slice(0, index).split('\n').length

export function lintIcons(files: Source[]): string[] {
  return files.flatMap(({ path, source }) =>
    unknownIcons(source).map(
      (name) =>
        `design: ${path}: icon '${name}' is not in @tabler/icons-react; pick an existing Icon… name.`,
    ),
  )
}

export function lintSources(files: Source[]): string[] {
  const errors: string[] = [...lintIcons(files)]
  for (const { path, source } of files) {
    const at = (index: number) => `design: ${path}:${lineAt(source, index)}:`
    if (path === 'example.tsx' && !/<MiniPanel\b/.test(source))
      errors.push(
        `design: example.tsx: must render <MiniPanel> from '../../preview/mini-panel', the Ravand panel frame (menu, header, breadcrumbs). Keep the scaffold's example.tsx and build the screen in files/modules/ and files/routes.tsx; never render a bare page.`,
      )
    for (const m of [
      ...source.matchAll(HEX),
      ...source.matchAll(COLOUR_FUNCTION),
    ])
      errors.push(
        `${at(m.index)} hard-coded colour '${m[0]}'; use theme tokens (bg-primary, text-muted-foreground, border, bg-card…) so both themes read well.`,
      )
    for (const m of source.matchAll(PALETTE_CLASS))
      errors.push(
        `${at(m.index)} palette colour '${m[0]}'; brand colours live only in theme.css: use primary, secondary, muted, accent or destructive tokens.`,
      )
    for (const m of source.matchAll(STATUS_TOKEN))
      errors.push(
        `${at(m.index)} '${m[0]}' is not a token; show status with a Badge variant.`,
      )
    for (const m of source.matchAll(PHYSICAL_CLASS)) {
      const name = m[0].replace(/^-/, '')
      const key = Object.keys(PHYSICAL_HINT)
        .sort((a, b) => b.length - a.length)
        .find((k) => name === k || name.startsWith(`${k}-`))
      errors.push(
        `${at(m.index)} physical class '${m[0]}'; RTL first: use the logical one${key ? ` (${PHYSICAL_HINT[key]}-…)` : ''}.`,
      )
    }
    if (/from\s+['"]@bonyad\/ui['"]/.test(source))
      errors.push(
        `design: ${path}: import components one by one: '@bonyad/ui/<name>'.`,
      )
    if (/from\s+['"]@\/components\/ui\//.test(source))
      errors.push(
        `design: ${path}: shadcn components come from '@bonyad/ui/<name>', never a local components/ui copy.`,
      )
  }
  return errors
}

/** `ravand check` (packages/ravand-mcp) on the demo's files/, Ravand's app-structure rules. */
export function lintStructure(demo: string): string[] {
  if (!existsSync(join(demo, 'files'))) return []
  const result = check(join(demo, 'files'))
  return result.problems.map(
    ({ rule, file, line, message }) =>
      `design: files/${file}:${line}: [${rule}] ${message}`,
  )
}

export async function lintDemo(demo: string): Promise<string[]> {
  const allPaths = await listDemoFiles(demo)
  const paths = allPaths.filter((p) => /\.[cm]?[jt]sx?$/.test(p))
  const files = await Promise.all(
    paths.map(async (path) => ({
      path,
      source: await readFile(join(demo, path), 'utf8'),
    })),
  )
  return [
    ...lintSources(files.filter((f) => f.path.endsWith('.tsx'))),
    ...lintIcons(files.filter((f) => !f.path.endsWith('.tsx'))),
    ...lintCopy(files),
    ...files.flatMap((f) => lintUi(f.path, f.source)),
    ...files.flatMap((f) =>
      lintProvenance(f.path, f.source, new Set(allPaths)),
    ),
    ...lintStructure(demo),
  ]
}
