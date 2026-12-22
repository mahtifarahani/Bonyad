import type { PreviewReport } from '../../shared/protocol.ts'

import { posix } from 'node:path'

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1]
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(
          next[j]! + 1,
          row[j + 1]! + 1,
          row[j]! + Number(a[i] !== b[j]),
        ),
      )
    row = next
  }
  return row[b.length]!
}

export function fixHint(error: string, demoFiles: readonly string[]): string {
  const reference = error.match(
    /\bReferenceError: ([$\p{ID_Start}][$\p{ID_Continue}]*) is not defined/u,
  )
  if (reference) {
    const file = demoFiles.find((file) => {
      const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`(?:^|[/\\s("'=])${escaped}(?=[:?\\s)"'#]|$)`).test(
        error,
      )
    })
    return file
      ? `${reference[1]} is used but not declared or imported in ${file}; define it or import it`
      : ''
  }
  // apps/demo's file routes end in a slash ('/(app)/orders/'); a demo's code routes do not.
  const match = error.match(/Could not find an active match from "([^"]+)\/"/)
  if (match)
    return `a demo's route ids have no trailing slash: use getRouteApi('${match[1]}')`
  const vite = error.match(
    /Failed to resolve import ["']([^"']+)["'] from ["']([^"']+)["']/,
  )
  const provenance = error.match(
    /(?:^|\n)design: ([^\n]+?): import '([^']+)' is not allowed or does not resolve inside the demo/,
  )
  const spec = vite?.[1] ?? provenance?.[2]
  const importer = vite?.[2] ?? provenance?.[1]
  // The lint allows this import, so only the frame can fail to resolve it.
  if (vite && /^@(?:bonyad|tanstack)\//.test(spec!))
    return `if ${spec} is a documented import, the preview itself is broken, not your files: do not search for it, end the turn and tell the person`
  if (!spec?.startsWith('.') || !importer) return ''
  const file = importer
    .replace(/[?#].*$/, '')
    .replace(/^.*\/demos\/[^/]+\//, '')
  const target = posix.resolve(
    '/demo',
    posix.dirname(file),
    spec.split('?')[0]!,
  )
  if (!target.startsWith('/demo/')) return ''
  const relative = target.slice('/demo/'.length)
  const comparable = (path: string) =>
    posix.extname(relative) ? path : path.replace(/\.[jt]sx?$/, '')
  let closest = ''
  let best = Infinity
  for (const candidate of [...demoFiles].sort()) {
    const path = comparable(candidate)
    const d = Math.min(
      distance(relative, path),
      distance(relative, path.replace(/\/index$/, '')),
    )
    if (d === 0) return ''
    if (d < best) {
      best = d
      closest = candidate
    }
  }
  return best <= relative.length / 3
    ? `closest existing path: ${closest}`
    : `write ${relative} before the file that imports it`
}

export function cleanError(error: string): string {
  return error
    .split('\n')
    .filter((line) => !/^\s*at\s|^\s*\^+\s*$/.test(line))
    .map((line) => line.replace(/^\s*\[vite\]\s*/, ''))
    .join('\n')
    .trim()
    .slice(0, 2000)
}

export function reportErrors(r: PreviewReport): string[] {
  return [
    ...new Set(
      [...r.buildErrors, ...r.runtimeErrors, ...r.consoleErrors].map(
        cleanError,
      ),
    ),
  ].filter(Boolean)
}
