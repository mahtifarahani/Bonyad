import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, win32 } from 'node:path'

import { ToolError } from '../errors.ts'
import { inside } from '../paths.ts'
import ts from '../typescript.ts'

export function safeJoin(root: string, rel: string): string {
  if (!rel || rel.includes('\0') || isAbsolute(rel) || win32.isAbsolute(rel))
    throw new ToolError('path must be relative')
  if (rel.split(/[\\/]/).includes('..'))
    throw new ToolError('path leaves its folder')
  const base = resolve(root)
  const path = resolve(base, rel)
  const canonical = (path: string) => {
    let ancestor = path
    for (;;) {
      try {
        lstatSync(ancestor)
        break
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
        ancestor = dirname(ancestor)
      }
    }
    try {
      return resolve(realpathSync(ancestor), relative(ancestor, path))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT')
        throw new ToolError('path resolves outside its folder')
      throw error
    }
  }
  if (!inside(base, path) || !inside(canonical(base), canonical(path)))
    throw new ToolError('path resolves outside its folder')
  return path
}

export function readTreeSync(dir: string): Record<string, string> {
  const files: Record<string, string> = {}
  function walk(folder: string) {
    for (const entry of readdirSync(join(dir, folder), {
      withFileTypes: true,
    })) {
      const rel = folder ? `${folder}/${entry.name}` : entry.name
      if (entry.isDirectory()) walk(rel)
      else if (entry.isFile() && /\.tsx?$/.test(entry.name))
        files[rel] = readFileSync(safeJoin(dir, rel), 'utf8')
    }
  }
  walk('')
  return files
}

export function jsxRangeAt(
  source: string,
  line: number,
  col: number,
): { start: number; end: number } | null {
  if (!Number.isInteger(line) || line < 1 || !Number.isInteger(col) || col < 1)
    return null
  const file = ts.createSourceFile(
    'source.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  let first: { start: number; end: number } | null = null
  let exact: { start: number; end: number } | null = null
  function visit(node: ts.Node) {
    if (
      ts.isJsxElement(node) ||
      ts.isJsxSelfClosingElement(node) ||
      ts.isJsxFragment(node)
    ) {
      const loc = file.getLineAndCharacterOfPosition(node.getStart(file))
      if (loc.line + 1 === line) {
        const range = {
          start: line,
          end: file.getLineAndCharacterOfPosition(node.end - 1).line + 1,
        }
        first ??= range
        if (loc.character + 1 === col) exact = range
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return exact ?? first
}

export function normaliseText(s: string): string {
  const entities: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    '#39': "'",
    nbsp: ' ',
  }
  return s
    .replace(
      /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|nbsp);/gi,
      (entity, code: string) => {
        if (entities[code] !== undefined) return entities[code]
        if (!code.startsWith('#')) return entity
        const point = /^#x/i.test(code)
          ? parseInt(code.slice(2), 16)
          : Number(code.slice(1))
        return point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff)
          ? String.fromCodePoint(point)
          : entity
      },
    )
    .split(/\r\n?|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ')
}

export interface LiteralHit {
  file: string
  line: number
  start: number
  end: number
  kind: 'jsx-text' | 'string' | 'jsx-attr'
  prop?: string
  data: boolean
}

function wrapped(node: ts.Node): boolean {
  return (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isTypeAssertionExpression(node) ||
    ts.isNonNullExpression(node) ||
    ts.isSatisfiesExpression(node)
  )
}

function excluded(node: ts.Node): boolean {
  for (let current = node; current.parent; current = current.parent) {
    const parent = current.parent
    if (
      ts.isTypeNode(parent) ||
      ts.isImportDeclaration(parent) ||
      ts.isExportDeclaration(parent) ||
      ts.isImportEqualsDeclaration(parent) ||
      ts.isComputedPropertyName(parent)
    )
      return true
    if ('name' in parent && parent.name === current) return true
    if (
      ts.isElementAccessExpression(parent) &&
      parent.argumentExpression === current
    )
      return true
    if (
      ts.isCallExpression(parent) &&
      parent.expression.kind === ts.SyntaxKind.ImportKeyword
    )
      return true
  }
  let operand = node
  while (operand.parent && wrapped(operand.parent)) operand = operand.parent
  const parent = operand.parent
  return (
    !!parent &&
    ts.isBinaryExpression(parent) &&
    (parent.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken ||
      parent.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken)
  )
}

function literalProp(node: ts.Node): string | undefined {
  let value = node
  while (
    value.parent &&
    (wrapped(value.parent) || ts.isJsxExpression(value.parent))
  )
    value = value.parent
  const parent = value.parent
  if (parent && ts.isJsxAttribute(parent)) return parent.name.getText()
  if (
    parent &&
    ts.isPropertyAssignment(parent) &&
    parent.initializer === value
  ) {
    const name = parent.name
    if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text
  }
}

export function findLiterals(
  files: Record<string, string>,
  text: string,
): LiteralHit[] {
  const hits: LiteralHit[] = []
  const wanted = normaliseText(text)
  for (const [path, source] of Object.entries(files)) {
    const file = ts.createSourceFile(
      path,
      source,
      ts.ScriptTarget.Latest,
      true,
      path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    )
    function visit(node: ts.Node) {
      if (ts.isTemplateExpression(node)) return
      if (
        (ts.isJsxText(node) ||
          ts.isStringLiteral(node) ||
          ts.isNoSubstitutionTemplateLiteral(node)) &&
        !excluded(node) &&
        !(
          ts.isNoSubstitutionTemplateLiteral(node) && node.text.includes('${')
        ) &&
        normaliseText(node.text) === wanted
      ) {
        const start = ts.isJsxText(node) ? node.pos : node.getStart(file)
        const prop = literalProp(node)
        hits.push({
          file: path,
          line: file.getLineAndCharacterOfPosition(start).line + 1,
          start,
          end: node.end,
          kind: ts.isJsxText(node)
            ? 'jsx-text'
            : ts.isJsxAttribute(node.parent)
              ? 'jsx-attr'
              : 'string',
          ...(prop !== undefined && { prop }),
          data: path === 'files/mock-api.ts',
        })
      }
      ts.forEachChild(node, visit)
    }
    visit(file)
  }
  return hits
}

export function excerpt(source: string, line: number, radius = 7): string {
  return source
    .split(/\r\n?|\n/)
    .map((text, i) => ({ text, n: i + 1 }))
    .filter(({ n }) => n >= line - radius && n <= line + radius)
    .map(({ text, n }) => `${n}: ${text}`)
    .join('\n')
}
