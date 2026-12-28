// Requests of an `api.ts` that no MSW handler answers: `/products` beside a handler of
// `/api/products`. The dev server answers them with the app's own index.html.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { closing, type Sources } from './filter-options.js'

export interface UnansweredPath {
  index: number
  path: string
  /** The handler that has this path under another prefix, if one does. */
  handler?: string
  /** The path to request instead. */
  expected?: string
  /** How many more requests of the file miss their handler. */
  more: number
}

const segments = (path: string) => path.split('/').filter(Boolean)

/** `:id` and `${id}` stand for any one segment. */
const same = (a: string[], b: string[]) =>
  a.length === b.length &&
  a.every(
    (part, i) =>
      part === b[i] || /^[:*]/.test(part) || /^[:*]/.test(b[i] ?? ''),
  )

/**
 * Are these segments where an API lives (`/api/v1`), not a resource (`/api/orders/:id`)? Other words
 * only when every handler starts with them, and goes on to different things.
 */
const isPrefix = (parts: string[], handlers: string[][] = []) =>
  parts.every((part) => /^(?:api|rest|v\d+)$/i.test(part)) ||
  (!parts.some((part) => /^[:*]/.test(part)) &&
    handlers.every(
      (handler) =>
        handler.length > parts.length &&
        parts.every((part, i) => part === handler[i]),
    ) &&
    new Set(handlers.map((handler) => handler[parts.length])).size > 1)

/** The handlers' paths; `undefined` when one isn't written as a plain text, so nothing is sure. */
export function mockPaths(
  srcDir: string,
  read: (path: string) => string,
): string[] | undefined {
  const dir = join(srcDir, 'mocks')
  if (!existsSync(dir)) return undefined
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(
    (name) => /\.[tj]sx?$/.test(name) && !/\.(?:test|spec)\./.test(name),
  )
  const paths: string[] = []
  for (const file of files) {
    const text = read(join(dir, file))
    // GraphQL, or a handler of every request.
    if (/\bgraphql\s*\.|\bhttp\s*\.\s*all\b/.test(text)) return undefined
    for (const m of text.matchAll(
      /\bhttp\s*\.\s*(?:get|post|put|patch|delete)\s*(?:<[^()]*>)?\(\s*(?:(['"`])([^'"`$]*)\1)?/g,
    )) {
      if (m[2] === undefined) return undefined
      // Another server, or any address with this path.
      if (!m[2].startsWith('/')) return undefined
      paths.push(m[2])
    }
  }
  return paths.length ? paths : undefined
}

/** Does the client request the path as it is given, with no base address? */
export function clientAddsNothing(sources: Sources): boolean {
  const clients = [...sources].filter(([file]) =>
    file.startsWith('modules/API/'),
  )
  const calls = clients.flatMap(([, text]) =>
    [...text.matchAll(/(?<![\w.])fetch\(\s*([^,)]*)/g)].map((m) =>
      m[1]!.trim(),
    ),
  )
  return (
    calls.length > 0 &&
    calls.every((argument) => /^(?:path|url|input|endpoint)$/.test(argument)) &&
    !clients.some(([, text]) =>
      /\b(?:path|url|input|endpoint)\s*=[^=>]|\b(?:base_?url|prefixUrl)\b|\bfrom\s+['"](?:axios|ky|ofetch|redaxios)['"]/i.test(
        text,
      ),
    )
  )
}

/** The path in the quotes that open at `open`, with `:x` for each `${…}` that is a whole segment. */
function readPath(text: string, open: number): string {
  const quote = text[open]!
  let path = ''
  for (let i = open + 1; i < text.length; i++) {
    const c = text[i]!
    if (c === quote || c === '?' || c === '\n') break
    if (c === '$' && text[i + 1] === '{') {
      // `/orders${query}`: what follows is no segment of its own.
      if (!path.endsWith('/')) break
      path += ':x'
      i = closing(text, i + 1)
    } else path += c
  }
  return path
}

/**
 * The first request of an `api.ts` that only a handler with another prefix has or, without one, the
 * first that no handler has at all.
 */
export function unansweredPath(
  text: string,
  handlers: string[],
): UnansweredPath | undefined {
  const names = [
    ...text.matchAll(
      /^import\s*\{([^}]*)\}\s*from\s*['"](?:@\/modules|[./]+)\/API\/[^'"]*['"]/gm,
    ),
  ].flatMap((m) =>
    m[1]!.split(',').map((name) =>
      name
        .trim()
        .split(/\s+as\s+/)
        .at(-1)!,
    ),
  )
  const callee = ['fetch', ...names].filter((name) => /^[a-z]\w*$/.test(name))
  const known = handlers.map(segments)
  const found: UnansweredPath[] = []
  const missing: UnansweredPath[] = []
  for (const m of text.matchAll(
    new RegExp(`(?<![\\w.])(?:${callee.join('|')})\\b`, 'g'),
  )) {
    let at = m.index + m[0].length
    if (text[at] === '<') {
      // `request<{ items: Order[] }>(`
      let depth = 0
      for (; at < text.length; at++) {
        if (text[at] === '<') depth++
        else if (text[at] === '>' && text[at - 1] !== '=' && --depth === 0)
          break
      }
      at++
    }
    const open = /^\(\s*(?=['"`]\/)/.exec(text.slice(at, at + 200))
    if (!open) continue
    const index = at + open[0].length
    const path = readPath(text, index)
    const asked = segments(path)
    // `/${name}` alone says nothing.
    if (!asked.some((part) => !part.startsWith(':'))) continue
    if (known.some((handler) => same(handler, asked))) continue
    const under = known.findIndex(
      (handler) =>
        handler.length > asked.length &&
        isPrefix(handler.slice(0, -asked.length), known) &&
        same(handler.slice(-asked.length), asked),
    )
    const above = known.findIndex(
      (handler) =>
        asked.length > handler.length &&
        handler.some((part) => !/^[:*]/.test(part)) &&
        isPrefix(asked.slice(0, -handler.length)) &&
        same(handler, asked.slice(-handler.length)),
    )
    const hit = under === -1 ? above : under
    const shown = path.replaceAll(':x', '…')
    if (hit === -1) {
      // Written in full, so surely without a handler.
      if (/['"`?]/.test(text[index + 1 + path.length] ?? ''))
        missing.push({ index, path, more: 0 })
      continue
    }
    found.push({
      index,
      path: shown,
      handler: handlers[hit]!,
      expected:
        under === -1
          ? `/${segments(shown)
              .slice(asked.length - known[hit]!.length)
              .join('/')}`
          : `/${[...known[hit]!.slice(0, -asked.length), ...segments(shown)].join('/')}`,
      more: 0,
    })
  }
  const hits = found.length ? found : missing
  return hits[0] && { ...hits[0], more: hits.length - 1 }
}
