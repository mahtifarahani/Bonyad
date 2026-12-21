import ts from '../typescript.ts'

type Range = [number, number]
type Change = { before: Range; after: Range }

function lines(source: string): string[] {
  return source === '' ? [] : source.split('\n')
}

// Internal ranges are zero-based and half-open on both sides of the diff.
function changes(before: string[], after: string[]): Change[] {
  let start = 0
  let beforeEnd = before.length
  let afterEnd = after.length
  while (
    start < beforeEnd &&
    start < afterEnd &&
    before[start] === after[start]
  )
    start++
  while (
    beforeEnd > start &&
    afterEnd > start &&
    before[beforeEnd - 1] === after[afterEnd - 1]
  ) {
    beforeEnd--
    afterEnd--
  }
  const n = beforeEnd - start
  const m = afterEnd - start
  if (!n && !m) return []
  if (!n || !m || n * m > 4_000_000) {
    return [{ before: [start, beforeEnd], after: [start, afterEnd] }]
  }

  const width = m + 1
  const lcs = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i * width + j] =
        before[start + i] === after[start + j]
          ? 1 + lcs[(i + 1) * width + j + 1]
          : Math.max(lcs[(i + 1) * width + j], lcs[i * width + j + 1])
    }
  }

  const result: Change[] = []
  let pending: Change | undefined
  let i = 0
  let j = 0
  while (i < n || j < m) {
    if (i < n && j < m && before[start + i] === after[start + j]) {
      if (pending) result.push(pending)
      pending = undefined
      i++
      j++
    } else {
      pending ??= {
        before: [start + i, start + i],
        after: [start + j, start + j],
      }
      if (
        i < n &&
        (j === m || lcs[(i + 1) * width + j] >= lcs[i * width + j + 1])
      )
        i++
      else j++
      pending.before[1] = start + i
      pending.after[1] = start + j
    }
  }
  if (pending) result.push(pending)
  return result
}

function beforeRange(change: Change): Range {
  const [start, end] = change.before
  return [start === end ? start : start + 1, end]
}

function importLines(source: string): Set<number> {
  const ast = ts.createSourceFile(
    'scope.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const result = new Set<number>()
  for (const statement of ast.statements) {
    if (!ts.isImportDeclaration(statement)) continue
    const start = ast.getLineAndCharacterOfPosition(
      statement.getStart(ast),
    ).line
    const end = ast.getLineAndCharacterOfPosition(statement.end - 1).line
    for (let line = start; line <= end; line++) result.add(line)
  }
  // An import sharing a line with runtime code must not exempt that code.
  for (const statement of ast.statements) {
    if (ts.isImportDeclaration(statement)) continue
    const start = ast.getLineAndCharacterOfPosition(
      statement.getStart(ast),
    ).line
    const end = ast.getLineAndCharacterOfPosition(statement.end - 1).line
    for (let line = start; line <= end; line++) result.delete(line)
  }
  return result
}

function onlyImports([start, end]: Range, imports: Set<number>): boolean {
  for (let line = start; line < end; line++) {
    if (!imports.has(line)) return false
  }
  return true
}

function covered([start, end]: Range, allowed: Range[]): boolean {
  let next = start
  for (const [from, to] of [...allowed].sort((a, b) => a[0] - b[0])) {
    if (from > next) return false
    if (to >= end) return true
    next = Math.max(next, to + 1)
  }
  return false
}

export function outsideScope(
  before: Record<string, string>,
  after: Record<string, string>,
  allowed: Map<string, Range[]>,
  allowedFiles: Set<string>,
): { file: string; lines: Range[] }[] {
  const result: { file: string; lines: Range[] }[] = []
  for (const file of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const ranges = allowed.get(file)
    if (
      file === 'files/mock-api.ts' ||
      allowedFiles.has(file) ||
      ranges?.length === 0
    )
      continue
    const hadFile = Object.hasOwn(before, file)
    const hasFile = Object.hasOwn(after, file)
    if (hadFile && hasFile && before[file] === after[file]) continue
    const oldSource = hadFile ? before[file] : ''
    const newSource = hasFile ? after[file] : ''
    const edits = changes(lines(oldSource), lines(newSource))
    const oldImports = importLines(oldSource)
    const newImports = importLines(newSource)
    const nonImports = edits.filter(
      (change) =>
        !onlyImports(change.before, oldImports) ||
        !onlyImports(change.after, newImports),
    )
    if (edits.length && !nonImports.length) continue
    if (!hadFile || !hasFile || !ranges) {
      result.push({ file, lines: [] })
      continue
    }
    const outside = nonImports
      .map(beforeRange)
      .filter((range) => !covered(range, ranges))
    if (outside.length) result.push({ file, lines: outside })
  }
  return result
}
