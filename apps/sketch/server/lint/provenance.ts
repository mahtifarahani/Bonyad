import { readFile, stat } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'

import ts from '../typescript.ts'

export interface Source {
  path: string
  source: string
}

// Geometry findings carry this prefix; a baseline never excuses them.
export const LAYOUT_PREFIX = 'layout: '
export const isLayoutError = (error: string) => error.startsWith(LAYOUT_PREFIX)

// Ignore shifted line numbers and measured pixels, but preserve multiplicity: a second violation is new.
export const errorKey = (error: string) =>
  error.replace(/(:\d+)+(?=: )/g, '').replace(/\d+(?:\.\d+)?px/g, 'Npx')

export function introducedErrors(
  current: string[],
  baseline: string[],
): string[] {
  const key = errorKey
  const remaining = baseline.map(key)
  return current.filter((error) => {
    if (isLayoutError(error)) return true
    const index = remaining.indexOf(key(error))
    if (index < 0) return true
    remaining.splice(index, 1)
    return false
  })
}

export function imports(
  source: string,
): { spec: string; bindings: string[] }[] {
  const result: { spec: string; bindings: string[] }[] = []
  const ast = ts.createSourceFile(
    'source.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  function visit(node: ts.Node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const bindings =
        ts.isImportDeclaration(node) && node.importClause
          ? [
              node.importClause.name ? 'default' : '',
              ...(node.importClause.namedBindings &&
              ts.isNamedImports(node.importClause.namedBindings)
                ? node.importClause.namedBindings.elements.map(
                    (e: ts.ImportSpecifier) => (e.propertyName ?? e.name).text,
                  )
                : node.importClause.namedBindings
                  ? ['*']
                  : []),
            ].filter(Boolean)
          : ['*']
      result.push({ spec: node.moduleSpecifier.text, bindings })
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    )
      result.push({ spec: node.arguments[0].text, bindings: ['*'] })
    ts.forEachChild(node, visit)
  }
  visit(ast)
  return result
}

const isFile = (path: string) =>
  stat(path).then(
    (info) => info.isFile(),
    () => false,
  )

// True when `file` (a path inside the demo) is imported, directly or not, by example.tsx.
// Anything it cannot decide counts as mounted, so the browser still sees the file.
export async function mountedFromEntry(
  demo: string,
  file: string,
): Promise<boolean> {
  const entry = 'example.tsx'
  if (file === entry || !(await isFile(join(demo, entry)))) return true
  const seen = new Set([entry])
  const queue = [entry]
  while (queue.length) {
    const from = queue.pop()!
    const source = await readFile(join(demo, from), 'utf8').catch(() => '')
    if (source.includes('import.meta.glob')) return true
    for (const { spec } of imports(source)) {
      if (!spec.startsWith('.') && !spec.startsWith('@/')) continue
      const base =
        demoRelative(spec) ?? join(dirname(from), spec.split('?')[0]!)
      if (base.startsWith('..')) continue
      for (const candidate of [
        base,
        `${base}.tsx`,
        `${base}.ts`,
        join(base, 'index.tsx'),
        join(base, 'index.ts'),
      ]) {
        if (!(await isFile(join(demo, candidate)))) continue
        if (candidate === file) return true
        if (!seen.has(candidate) && /\.(tsx?|jsx?|mts)$/.test(candidate)) {
          seen.add(candidate)
          queue.push(candidate)
        }
        break
      }
    }
  }
  return false
}

// What a demo may import: Bonyad's packages and what they are built on. Everything else is either
// already inside @bonyad/ui / @bonyad/ravand or a new dependency the preview does not have.
export const ADMITTED_PREVIEW_PACKAGES: ReadonlySet<string> = new Set([
  '@bonyad/ui',
  '@bonyad/ravand',
  '@tabler/icons-react',
  '@tanstack/charts',
  '@tanstack/react-form',
  '@tanstack/react-hotkeys',
  '@tanstack/react-query',
  '@tanstack/react-router',
  '@tanstack/react-table',
  'react',
  'react-dom',
  'sonner',
  'zod',
])

// `@/x` inside a demo is its files/ folder, as `@/` is src/ in apps/demo.
const demoRelative = (spec: string) =>
  spec.startsWith('@/') ? `files/${spec.slice(2)}` : null

export function lintProvenance(
  path: string,
  source: string,
  files: Set<string>,
): string[] {
  const errors: string[] = []
  for (const { spec } of imports(source)) {
    const pkg = spec.startsWith('@')
      ? spec.split('/').slice(0, 2).join('/')
      : spec.split('/')[0]
    let allowed = ADMITTED_PREVIEW_PACKAGES.has(pkg)
    if (spec.startsWith('.') || spec.startsWith('@/')) {
      const target = spec.startsWith('@/')
        ? resolve('/demo', demoRelative(spec)!)
        : resolve('/demo', dirname(path), spec.split('?')[0])
      allowed =
        target === '/preview/mini-panel' ||
        ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx'].some(
          (ext) => files.has((target + ext).replace(/^\/demo\//, '')),
        )
    }
    if (!allowed)
      errors.push(
        `design: ${path}: import '${spec}' is not allowed or does not resolve inside the demo; use an allowed preview package or a relative demo file.`,
      )
  }
  return errors
}
