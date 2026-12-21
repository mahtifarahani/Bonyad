import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import ts from '../typescript.ts'

// Icons come from @tabler/icons-react (Bonyad's icon set). A made-up name only fails in the
// browser, so every write is checked against the names the package really exports.
let known: Set<string> | undefined
function tablerNames(): Set<string> {
  if (known) return known
  const require = createRequire(import.meta.url)
  // The typings are not an exported subpath; they sit next to the CommonJS entry's folder.
  const types = join(
    dirname(require.resolve('@tabler/icons-react')),
    '../tabler-icons-react.d.ts',
  )
  known = new Set(
    [
      ...readFileSync(types, 'utf8').matchAll(/\bdeclare const (Icon\w+)\b/g),
    ].map((m) => m[1]!),
  )
  return known
}

export const isTablerIcon = (name: string) => tablerNames().has(name)

/** Names imported from @tabler/icons-react that the package does not export. */
export function unknownIcons(source: string): string[] {
  const ast = ts.createSourceFile(
    'icons.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const unknown: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === '@tabler/icons-react'
    ) {
      const bindings = node.importClause?.namedBindings
      if (bindings && ts.isNamedImports(bindings))
        for (const element of bindings.elements) {
          const name = (element.propertyName ?? element.name).text
          if (name.startsWith('Icon') && !isTablerIcon(name)) unknown.push(name)
        }
    }
    ts.forEachChild(node, visit)
  }
  visit(ast)
  return unknown
}

export function iconReport(path: string, names: string[]): string {
  return names
    .map(
      (name) =>
        `icons: ${path}: '${name}' is not in @tabler/icons-react; pick an existing Icon… name.`,
    )
    .join('\n')
}

export async function checkFileIcons(
  file: string,
  display: string,
): Promise<string> {
  return iconReport(display, unknownIcons(await readFile(file, 'utf8')))
}
