import type { ToolDeps } from '../tools/sdk-tools.ts'
import type { PromptContext } from './prompt.ts'

import { posix } from 'node:path'

import {
  attachmentPath,
  listAttachments,
  markAnnounced,
  preparedDir,
  preparedTextPath,
  readPreparedIndex,
} from '../inputs/attachments.ts'
import ts from '../typescript.ts'

const announced = new Map<string, string[]>()

export function inputsPrompt(c: PromptContext): string {
  const attachments = listAttachments(c.id)
  if (!attachments.length) return ''
  const roster = `[attachments in this chat] ${attachments.map((a) => `${a.name} (${a.kind}, id ${a.id})`).join('; ')}`
  const fresh = c.auto
    ? []
    : attachments.filter((a) => a.announcedTurn === null)
  if (!fresh.length) return roster
  const lines = fresh.map((a) => {
    if (a.kind === 'swagger') {
      let index: string
      try {
        index = readPreparedIndex(c.id, a.id)
      } catch {
        index = `# ${a.name}\n(index missing; use mcp__sketch__api_spec { tag } to list operations)`
      }
      const title = index.split('\n')[0].replace(/^# /, '')
      return `- swagger «${title}» (id ${a.id}). It is the API: take field names, types, enums and filter parameters from mcp__sketch__api_spec; mock data follows the response schema; write "// operation: <key>" above each mock hook in files/mock-api.ts; name each field you add that the spec lacks, with its reason, in your summary. Index:\n${index}`
    }
    if (a.kind === 'figma') {
      return `- Figma frame «${a.name.replace(/\.png$/, '')}» (id ${a.id}): call mcp__sketch__read_attachment(${JSON.stringify({ id: a.id })}) for its outline and image. Designers build right-to-left frames with left-to-right auto-layout: the first child of a horizontal group is the left (end) side in this panel. It gives content and layout only; the look follows the panel's rules. List differences in your summary.`
    }
    const read = `call mcp__sketch__read_attachment(${JSON.stringify({ id: a.id })}) to see it`
    const how =
      a.kind === 'table' || a.kind === 'text' || a.kind === 'pdf'
        ? `prepared text at ${preparedTextPath(preparedDir(c.id), a.id)}; read it with Read`
        : a.kind === 'image'
          ? read
          : `${a.kind} (id ${a.id}); ${read}`
    const look =
      a.kind === 'image'
        ? " It gives content and layout only; the look follows the panel's rules. List differences in your summary."
        : ''
    return `- ${a.name} (${a.kind}, id ${a.id}): ${how}${look}`
  })
  // A steered message composes under the same turn key; its ids join the turn's, never replace them.
  const key = `${c.id}:${c.turn}`
  announced.set(key, [
    ...new Set([...(announced.get(key) ?? []), ...fresh.map((a) => a.id)]),
  ])
  return `${roster}\n\n[new attachments] How to use each:\n${lines.join('\n')}`
}

export async function afterInputsTurn(c: {
  id: string
  turn: number
  ok: boolean
}): Promise<void> {
  const key = `${c.id}:${c.turn}`
  const ids = announced.get(key)
  announced.delete(key)
  if (c.ok && ids?.length) markAnnounced(c.id, ids, c.turn)
}

export function attachmentLabels(
  id: string,
  ids: string[],
): { id: string; name: string }[] {
  const attachments = listAttachments(id)
  return ids.flatMap((id) => {
    const attachment = attachments.find((a) => a.id === id)
    return attachment ? [{ id, name: attachment.name }] : []
  })
}

export function inputToolDeps(): Partial<ToolDeps> {
  return {
    attachmentsOf: listAttachments,
    attachmentFile: attachmentPath,
    preparedOf: preparedDir,
    extraReadRoots: (id) => [preparedDir(id)],
  }
}

export function inputsSummary(
  id: string,
  files: Record<string, string>,
): string {
  if (!listAttachments(id).some((a) => a.kind === 'swagger')) return ''
  const mock = files['files/mock-api.ts'] ?? ''
  const parsed = ts.createSourceFile(
    'mock-api.ts',
    mock,
    ts.ScriptTarget.Latest,
    true,
  )
  const operations = new Map<string, string>()
  for (const node of parsed.statements) {
    const key = (ts.getLeadingCommentRanges(mock, node.getFullStart()) ?? [])
      .map((range: { pos: number; end: number }) =>
        mock
          .slice(range.pos, range.end)
          .match(/^\/\/\s*operation:\s*(.+)$/)?.[1]
          ?.trim(),
      )
      .find(Boolean)
    if (!key) continue
    if (ts.isFunctionDeclaration(node) && node.name?.text.startsWith('use'))
      operations.set(node.name.text, key)
    if (ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations)
        if (
          ts.isIdentifier(declaration.name) &&
          declaration.name.text.startsWith('use')
        )
          operations.set(declaration.name.text, key)
    }
  }
  const lines: string[] = []
  for (const [file, source] of Object.entries(files)) {
    if (!file.endsWith('.tsx')) continue
    const screen = ts.createSourceFile(
      file,
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    )
    const keys = new Set<string>()
    for (const node of screen.statements) {
      if (
        !ts.isImportDeclaration(node) ||
        !ts.isStringLiteral(node.moduleSpecifier)
      )
        continue
      const path = node.moduleSpecifier.text
      const clause = node.importClause
      if (clause?.isTypeOnly) continue
      // Demos import the fake server as '@/mock-api' (`@/` is files/) or by a relative path.
      const target = path.startsWith('@/')
        ? `files/${path.slice(2)}`
        : path.startsWith('.')
          ? posix.join(posix.dirname(file), path)
          : ''
      if (target.replace(/\.tsx?$/, '') !== 'files/mock-api') continue
      const bindings = clause?.namedBindings
      if (!bindings || !ts.isNamedImports(bindings)) continue
      for (const item of bindings.elements) {
        const key = operations.get((item.propertyName ?? item.name).text)
        if (key && !item.isTypeOnly) keys.add(key)
      }
    }
    if (keys.size) lines.push(`- ${file}: ${[...keys].join(', ')}`)
  }
  return `## API operations\n${lines.length ? lines.join('\n') : 'none'}`
}
