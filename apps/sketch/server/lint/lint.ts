import type { Source } from './provenance.ts'

import { existsSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { check } from '@bonyad/ravand-mcp/core'

import { lintUiSource } from '../../../../packages/ui-mcp/src/lint.ts'
import { listDemoFiles } from '../demo-files.ts'
import { UI_DIR } from '../paths.ts'
import { unknownIcons } from './icons.ts'
import { lintCopy, lintUi } from './lint-copy.ts'
import { lintProvenance } from './provenance.ts'

// Bonyad's house rules for what demos write: the @bonyad/ui source lint `ui_doctor` runs
// (imports, UI SDK's render prop, Tabler icons, class helpers, logical classes, theme colours),
// strict here: every finding is a design error. Loaded from source, like the demos' packages.
let uiSubpaths: ReadonlySet<string> | undefined
/** Every subpath @bonyad/ui exports (button, lib/persian…), from its package.json. */
function validComponents(): ReadonlySet<string> {
  uiSubpaths ??= new Set(
    Object.keys(
      (
        JSON.parse(readFileSync(join(UI_DIR, 'package.json'), 'utf8')) as {
          exports: Record<string, unknown>
        }
      ).exports,
    )
      .filter((key) => !key.includes('*'))
      .map((key) => key.replace(/^\.\//, '')),
  )
  return uiSubpaths
}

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
    if (path === 'example.tsx' && !/<MiniPanel\b/.test(source))
      errors.push(
        `design: example.tsx: must render <MiniPanel> from '../../preview/mini-panel', the Ravand panel frame (menu, header, breadcrumbs). Keep the scaffold's example.tsx and build the screen in files/modules/ and files/routes.tsx; never render a bare page.`,
      )
    for (const issue of lintUiSource(path, source, {
      validComponents: validComponents(),
      strictColours: true,
    }))
      errors.push(
        `design: ${path}:${issue.line}: ${issue.message}${issue.fix && !issue.message.includes(issue.fix) ? ` Fix: ${issue.fix}` : ''}`,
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
  // The provider is MiniPanel's, so its locale is in example.tsx (Persian without one).
  const example = join(demo, 'example.tsx')
  const locale =
    (existsSync(example) &&
      /<MiniPanel\b[^>]*?\blocale=\{?['"]([\w-]+)['"]/.exec(
        readFileSync(example, 'utf8'),
      )?.[1]) ||
    'fa-IR'
  const result = check(join(demo, 'files'), undefined, { locale })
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
