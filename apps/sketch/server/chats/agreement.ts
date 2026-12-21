import type {
  ChatEvent,
  ChatEventBody,
  ManualEditResult,
  SelectionRef,
  TrayItem,
} from '../../shared/protocol.ts'
import type { PromptContext } from './prompt.ts'
import type { ChatStore } from './store.ts'

import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'

import { outsideScope } from '../agreement/scope.ts'
import {
  excerpt,
  findLiterals,
  jsxRangeAt,
  normaliseText,
  readTreeSync,
  safeJoin,
} from '../agreement/source.ts'
import { applyEdit, planTextEdit } from '../agreement/text-edit.ts'
import { cutHead } from '../inputs/text.ts'
import { demoDir, snapshotDir } from '../paths.ts'
import { finalTurnText } from './summary.ts'

const cutPrompt = (text: string): string =>
  text.length <= 8000
    ? text
    : cutHead(text, 8000 - `\n[cut: ${text.length} more characters]`.length)
const indent = (text: string): string => text.replace(/^/gm, '   ')

function itemPrompt(id: string, item: TrayItem): string {
  const parts = item.selection.map((ref) => selectionPrompt(id, ref))
  const note = `   note: ${item.note.trim() || '(no note: follow the general instruction)'}`
  return [
    ...parts.map((p) => `${item.n}. ${p.head}`),
    note,
    ...parts.map((p) => p.body).filter(Boolean),
  ].join('\n')
}

function selectionPrompt(
  id: string,
  ref: SelectionRef,
): { head: string; body: string } {
  const heading = `«${ref.label}»`
  try {
    if (!Number.isInteger(ref.snapshotTurn) || ref.snapshotTurn < 1)
      throw new Error('invalid snapshot turn')
    const dir = snapshotDir(id, ref.snapshotTurn)
    const path = ref.file ? safeJoin(dir, ref.file) : null
    if (!statSync(dir).isDirectory()) throw new Error('snapshot missing')
    const source = path ? readFileSync(path, 'utf8') : null
    let location = ''
    let context = ''
    if (source !== null) {
      if (!jsxRangeAt(source, ref.line, ref.col))
        throw new Error('no JSX at the selected location')
      const line = source.split(/\r\n?|\n/)[ref.line - 1]!
      const opening =
        /^<([\w.$:-]*)(?=[\s/>])/.exec(line.slice(ref.col - 1)) ??
        /<([\w.$:-]*)(?=[\s/>])/.exec(line)
      location = ` — ${ref.file}:${ref.line}:${ref.col} <${opening?.[1] ?? ref.component}>`
      context = `\n${indent(excerpt(source, ref.line))}`
    }
    const texts = [
      ...new Set(
        [ref.text, ref.hint].filter(
          (text): text is string => !!text && text.length <= 80,
        ),
      ),
    ]
    if (texts.length) {
      const files = readTreeSync(dir)
      for (const text of texts) {
        const hits = findLiterals(files, text).filter((hit) => !hit.data)
        if (hits.length > 3) continue
        for (const hit of hits)
          context += `\n   text ${JSON.stringify(text)} is defined at ${hit.file}:${hit.line}:\n${indent(excerpt(files[hit.file]!, hit.line))}`
      }
    }
    const row =
      ref.key !== undefined
        ? ` (row key ${ref.key}; the change applies to every row)`
        : ''
    return {
      head: `${heading}${location}${row}`,
      body: context.replace(/^\n/, ''),
    }
  } catch (error) {
    const reason =
      error instanceof Error
        ? 'code' in error
          ? String(error.code)
          : error.message
        : 'unreadable location'
    return { head: heading, body: `   (location unavailable: ${reason})` }
  }
}

export function agreementPrompt(c: PromptContext): string {
  const blocks: string[] = []
  if (!c.auto && c.body.items?.length) {
    blocks.push(
      '[selection] The person pointed at these parts of the preview. Change only these elements and their subtree unless a note asks otherwise. The general instruction below applies to every item without a note.\nAfter your three summary bullets, add one line per item: «<n>. انجام شد» or «<n>. انجام نشد: <reason>».',
    )
    for (const item of c.body.items) blocks.push(itemPrompt(c.id, item))
    // The system prompt forbids a footer after the bullets; the outcome lines are the exception.
    blocks.push(
      `[selection outcome] Required, as the one exception to "no footer after the bullets": after the three bullets, write one line per item, numbered as above, e.g. «${c.body.items[0]!.n}. انجام شد» or «${c.body.items[0]!.n}. انجام نشد: <reason>».`,
    )
  }
  const edits = c.store
    .events(c.id)
    .filter((e) => e.type === 'manual_edit')
    .reverse()
  if (edits.length && existsSync(demoDir(c.id))) {
    const files = readTreeSync(demoDir(c.id))
    const lines: string[] = []
    for (const edit of edits) {
      const source = files[edit.file]
      if (
        source !== undefined &&
        findLiterals({ [edit.file]: source }, edit.newText).length
      )
        lines.push(
          `- ${JSON.stringify(edit.oldText)} → ${JSON.stringify(edit.newText)} in ${edit.file}`,
        )
      if (lines.length === 10) break
    }
    if (lines.length)
      blocks.push(
        '[hand edits] The person edited these texts by hand. Keep them; do not revert them.\n' +
          lines.join('\n'),
      )
  }
  return cutPrompt(blocks.join('\n\n'))
}

export interface TurnEndContext {
  id: string
  turn: number
  ok: boolean
  store: ChatStore
}

export async function afterTurn(c: TurnEndContext): Promise<ChatEventBody[]> {
  const events = c.store.events(c.id)
  const user = events.find(
    (e) => e.type === 'user' && e.turn === c.turn && !e.steered,
  )
  if (user?.type !== 'user' || !user.items?.length) return []
  const outcomes = new Map<number, boolean>()
  for (const match of finalTurnText(events, c.turn).matchAll(
    /^\s*([0-9۰-۹]+)\.\s*(انجام شد|انجام نشد|done|not done)/gim,
  )) {
    const n = Number(
      match[1]!.replace(/[۰-۹]/g, (digit) =>
        String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)),
      ),
    )
    outcomes.set(
      n,
      match[2] === 'انجام شد' || match[2]!.toLowerCase() === 'done',
    )
  }
  const result: ChatEventBody[] = [
    {
      type: 'items_outcome',
      turn: c.turn,
      items: user.items.map((item) => ({
        n: item.n,
        done: outcomes.get(item.n) ?? false,
      })),
    },
  ]
  const refs = user.items.flatMap((item) => item.selection)
  const bases = new Set(refs.map((ref) => ref.snapshotTurn))
  const base = bases.size === 1 ? refs[0]!.snapshotTurn : c.turn - 1
  if (!c.ok || base < 1) return result

  let before: Record<string, string>
  let after: Record<string, string>
  try {
    before = readTreeSync(snapshotDir(c.id, base))
    after = readTreeSync(snapshotDir(c.id, c.turn))
  } catch (error) {
    console.warn('Scope check skipped: snapshots unavailable', error)
    return result
  }
  const allowed = new Map<string, [number, number][]>()
  const allowedFiles = new Set<string>()
  const selections = refs.map((ref) => ({
    ref,
    range:
      ref.file && before[ref.file] !== undefined
        ? jsxRangeAt(before[ref.file]!, ref.line, ref.col)
        : null,
  }))
  for (const { ref, range } of selections) {
    if (ref.file && range)
      allowed.set(ref.file, [
        ...(allowed.get(ref.file) ?? []),
        [range.start, range.end],
      ])
    for (const text of new Set(
      [ref.text, ref.hint].filter((text): text is string => !!text),
    )) {
      for (const hit of findLiterals(before, text)) {
        allowed.set(hit.file, [
          ...(allowed.get(hit.file) ?? []),
          [hit.line - 7, hit.line + 7],
        ])
        allowedFiles.add(hit.file)
      }
    }
  }
  const reverted = new Set<string>()
  for (const edit of events) {
    if (edit.type !== 'manual_edit' || edit.seq >= user.seq) continue
    const hits = findLiterals(
      { [edit.file]: before[edit.file] ?? '' },
      edit.newText,
    )
    if (
      !hits.length ||
      findLiterals({ [edit.file]: after[edit.file] ?? '' }, edit.newText).length
    )
      continue
    const targeted = selections.some(
      ({ ref, range }) =>
        [ref.text, ref.hint].some(
          (text) =>
            text !== undefined &&
            normaliseText(text) === normaliseText(edit.newText),
        ) ||
        (ref.file === edit.file &&
          range &&
          hits.some((hit) => hit.line >= range.start && hit.line <= range.end)),
    )
    if (!targeted) reverted.add(edit.newText)
  }
  const outside = outsideScope(before, after, allowed, allowedFiles)
  if (outside.length || reverted.size)
    result.unshift({
      type: 'scope_warning',
      turn: c.turn,
      outside,
      reverted: [...reverted],
    })
  return result
}

export async function applyManualEdit(e: {
  demo: string
  selection: SelectionRef
  oldText: string
  newText: string
}): Promise<
  | { patched: true; file: string }
  | Extract<ManualEditResult, { patched: false }>
> {
  if (e.selection.file) safeJoin(e.demo, e.selection.file)
  const files = readTreeSync(e.demo)
  const plan = planTextEdit(files, e.selection, e.oldText)
  if (plan.kind !== 'patch')
    return {
      patched: false,
      reason: plan.kind === 'none' ? 'from_data' : 'ambiguous',
    }
  const file = plan.hit.file
  writeFileSync(
    safeJoin(e.demo, file),
    applyEdit(files[file]!, plan.hit, e.newText),
  )
  return { patched: true, file }
}

export function agreementSummary(events: ChatEvent[]): string {
  const outcomes = new Map(
    events
      .filter((e) => e.type === 'items_outcome')
      .map((e) => [e.turn, e.items]),
  )
  const lines: string[] = []
  const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()
  for (const event of events) {
    if (event.type !== 'user' || event.steered) continue
    for (const item of event.items ?? []) {
      const label = oneLine(item.selection.map((ref) => ref.label).join('، '))
      const done = outcomes
        .get(event.turn)
        ?.find((outcome) => outcome.n === item.n)?.done
      lines.push(
        `turn ${event.turn}, item ${item.n} («${label}»): ${oneLine(item.note) || '(no note)'} — ${done ? 'done' : 'not done'}`,
      )
    }
  }
  return lines.length ? `## Pointed items\n\n${lines.join('\n')}` : ''
}
