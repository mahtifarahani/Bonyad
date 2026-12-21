import type { ChatEvent } from '../../shared/protocol.ts'
import type { ChatMeta } from './store.ts'

import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export function finalTurnText(events: ChatEvent[], turn: number): string {
  const selected = events.filter((e) => 'turn' in e && e.turn === turn)
  const end = selected.findLastIndex((e) => e.type === 'text')
  let start = end
  while (start > 0 && selected[start - 1]?.type === 'text') start--
  return selected
    .slice(start, end + 1)
    .map((e) => (e.type === 'text' ? e.delta : ''))
    .join('')
}

export function finalAgentText(events: ChatEvent[], turn: number) {
  const withText = events.filter((e) => e.type === 'text' && e.turn <= turn)
  const latest = withText.at(-1)
  if (!latest || latest.type !== 'text') return ''
  return finalTurnText(events, latest.turn)
}

interface SummaryInput {
  request: string
  userMessages: string[]
  finalSummary: string
  files: string[]
  mockEndpoints: string[]
  screenshot: string | null
  model: string
  approvedAt: number
  sections?: string[]
}

export function renderSummary(i: SummaryInput): string {
  const list = (values: string[]) =>
    values.length ? values.map((value) => '- ' + value).join('\n') : 'none'
  return (
    [
      '# sketch summary',
      'Approved ' +
        new Date(i.approvedAt).toISOString() +
        ' · model ' +
        i.model,
      '## Request',
      i.request,
      '## Messages',
      list(i.userMessages),
      '## Agent summary',
      i.finalSummary,
      '## Files',
      list(i.files),
      '## Mock endpoints',
      list(i.mockEndpoints),
      '## Screenshot',
      i.screenshot ?? 'none',
      ...(i.sections ?? []),
    ].join('\n\n') + '\n'
  )
}

// A demo's mock endpoints: the async functions files/mock-api.ts exports (`listCoupons`).
export function mockEndpoints(mockApiSource: string): string[] {
  const code = mockApiSource.replace(
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g,
    ' ',
  )
  const endpoint =
    /\bexport\s+async\s+function\s*\*?\s*([\w$]+)|\bexport\s+const\s+([\w$]+)\s*(?::[^=]+)?=\s*async\b/g
  return [...code.matchAll(endpoint)].map((match) => (match[1] ?? match[2])!)
}

// Writes summary.md into the demo folder. The caller composes the extra sections from the sources.
export async function writeApprovalSummary(o: {
  demo: string
  events: ChatEvent[]
  meta: Pick<ChatMeta, 'restoredTurn' | 'turns' | 'model'>
  screenshot: string
  listFiles: (demo: string) => Promise<string[]>
  sections: (sources: Record<string, string>) => string[]
}): Promise<{ summaryPath: string; approvedAt: number }> {
  const { demo, events, meta } = o
  const users = events.filter((e) => e.type === 'user' && !e.auto)
  let source = ''
  try {
    source = await readFile(join(demo, 'files/mock-api.ts'), 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  const approvedAt = Date.now(),
    summaryPath = join(demo, 'summary.md')
  const files = (await o.listFiles(demo)).filter((f) => f !== 'summary.md')
  const sources: Record<string, string> = {}
  for (const file of files.filter((f) => /\.tsx?$/.test(f)))
    sources[file] = await readFile(join(demo, file), 'utf8')
  await writeFile(
    summaryPath,
    renderSummary({
      request: users[0]?.type === 'user' ? users[0].text : '',
      userMessages: users.map((e) => (e.type === 'user' ? e.text : '')),
      finalSummary: finalAgentText(events, meta.restoredTurn ?? meta.turns),
      files,
      mockEndpoints: mockEndpoints(source),
      screenshot: o.screenshot,
      model: meta.model,
      approvedAt,
      sections: o.sections(sources),
    }),
  )
  return { summaryPath, approvedAt }
}
