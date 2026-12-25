import type { Source } from './provenance.ts'

import ts from '../typescript.ts'
import { introducedErrors } from './provenance.ts'

// System names are implementation details, not operator-facing vocabulary.
const INTERNAL_SYSTEM_NAMES =
  /\b(?:Metabase|pipeline|Jira)\b|متابیس|پایپ.?لاین/iu
const NOISE =
  /ساختگی|نمونه[\s‌]*(?:ٔ|ی|ای|های|ها[یي]?|ه)?(?:[\s‌]+تاریخی)?|داده[\s‌]*(?:های|‌های)[\s‌]+نمونه|پوشش داده|پوشش[\s‌]*ناقص|داده[\s‌]*ٔ?[\s‌]*تاریخی|واحد شمارش|به وقت تهران/u
const CODE = /\b[a-z][a-z0-9]*(?:[_-][a-z0-9]+)+\b/i
const UI_PROPERTIES = new Set(
  'title label header subheader description placeholder tooltip text message children helperText content'.split(
    ' ',
  ),
)
const parse = ({ path, source }: Source) =>
  ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
const tag = (node: ts.JsxOpeningLikeElement) =>
  node.tagName.getText().split('.').pop()!
const propertyName = (node: ts.Node) =>
  node.getText().replace(/^['"]|['"]$/g, '')
function visible(node: ts.StringLiteralLike): boolean {
  for (
    let parent: ts.Node | undefined = node.parent;
    parent;
    parent = parent.parent
  ) {
    if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent))
      return false
    if (ts.isJsxAttribute(parent))
      return UI_PROPERTIES.has(parent.name.getText())
    if (ts.isPropertyAssignment(parent))
      return UI_PROPERTIES.has(propertyName(parent.name))
    if (ts.isJsxExpression(parent))
      return (
        !ts.isJsxAttribute(parent.parent) ||
        UI_PROPERTIES.has(parent.parent.name.getText())
      )
  }
  return /[؀-ۿ]/.test(node.text)
}

export function lintCopy(
  files: Source[],
  originals: Record<string, string> = {},
): string[] {
  function check(sources: Source[]): string[] {
    const errors: string[] = []
    const trees = sources.map((file) => ({ ...file, ast: parse(file) }))
    for (const { path, ast } of trees) {
      const at = (node: ts.Node) =>
        `design: ${path}:${ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1}:`
      const emit = (node: ts.Node, message: string) =>
        errors.push(`${at(node)} ${message}`)
      function visit(node: ts.Node) {
        if (
          ts.isJsxText(node) ||
          (ts.isStringLiteralLike(node) && visible(node))
        ) {
          const text = node.text.trim()
          if (NOISE.test(text))
            emit(
              node,
              `demo/coverage/counting-unit/timezone text '${text}' does not belong on the page; say it in the summary instead.`,
            )
          if (INTERNAL_SYSTEM_NAMES.test(text) || CODE.test(text))
            emit(
              node,
              `internal table/service identifier in UI text '${text}'; use operator-facing words instead.`,
            )
        }
        if (
          ts.isCallExpression(node) &&
          ts.isPropertyAccessExpression(node.expression) &&
          node.expression.name.text === 'toLocaleString' &&
          node.arguments.some((arg: ts.Expression) =>
            /['"`]fa[-_]IR['"`]/i.test(arg.getText()),
          )
        )
          emit(
            node,
            "toLocaleString('fa-IR') is not the house formatter; use formatNumber, formatMoney or formatDate from useRavandStrings() or useLocale().",
          )
        if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
          if (tag(node) === 'Alert')
            emit(
              node,
              'Alert banners do not belong in the demo; say it in the summary instead.',
            )
        }
        ts.forEachChild(node, visit)
      }
      visit(ast)
    }
    return errors
  }
  return introducedErrors(
    check(files),
    check(
      Object.entries(originals).map(([path, source]) => ({ path, source })),
    ),
  )
}

const UI_WORDING_PROPERTIES = new Set([
  'title',
  'label',
  'header',
  'description',
  'placeholder',
  'tooltip',
  'text',
  'message',
  'children',
])
const WORDS = [
  ['فهرست', 'لیست'],
  ['الان', 'در حال حاضر'],
  ['sku', 'محصول'],
] as const

export function lintUi(path: string, source: string, original = ''): string[] {
  const errors: string[] = []
  const parse = (text: string) =>
    ts.createSourceFile(
      path,
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    )
  function strings(text: string): string[] {
    const result: string[] = []
    function visit(n: ts.Node) {
      if (ts.isJsxText(n)) result.push(n.text.trim())
      else if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const p = n.parent
        let container = p
        while (
          ts.isConditionalExpression(container) ||
          ts.isBinaryExpression(container) ||
          ts.isParenthesizedExpression(container)
        )
          container = container.parent
        if (
          (ts.isJsxAttribute(p) &&
            UI_WORDING_PROPERTIES.has(p.name.getText())) ||
          (ts.isJsxExpression(container) &&
            (!ts.isJsxAttribute(container.parent) ||
              UI_WORDING_PROPERTIES.has(container.parent.name.getText()))) ||
          (ts.isPropertyAssignment(p) &&
            p.initializer === n &&
            UI_WORDING_PROPERTIES.has(p.name.getText().replace(/['"]/g, ''))) ||
          /[\u0600-\u06ff]/.test(n.text)
        )
          result.push(n.text)
      }
      ts.forEachChild(n, visit)
    }
    visit(parse(text))
    return result.filter(Boolean)
  }
  const old = new Set(strings(original))
  for (const text of new Set(
    strings(source).filter((text) => !old.has(text)),
  )) {
    for (const [word, replacement] of WORDS)
      if (
        new RegExp(`(?<![\\p{L}\\p{N}_])${word}(?![\\p{L}\\p{N}_])`, 'iu').test(
          text,
        )
      )
        errors.push(
          `design: ${path}: UI wording '${word}' must be '${replacement}'.`,
        )
  }
  return [...new Set(errors)]
}
