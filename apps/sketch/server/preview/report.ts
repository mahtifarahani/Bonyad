import type { PreviewReport, RouteReport } from '../../shared/protocol.ts'

import { cleanError, reportErrors } from './error-text.ts'

export const ERROR_REMINDER =
  'The preview has errors. Fix them before you end the turn; a turn may not end while the preview is broken.'

export interface PreviewView {
  snapshot: string
  tables: {
    headers: { text: string; cut: boolean }[]
    rows: number
    horizontalScroll: boolean
  }[]
}

export function formatView(view: PreviewView): string {
  return [
    'view:',
    ...view.tables.map(
      (table, index) =>
        `table ${index + 1}: headers: ${table.headers.map((header) => `«${header.text}»${header.cut ? ' [cut]' : ''}`).join(', ')}; rows: ${table.rows}; horizontal scroll: ${table.horizontalScroll}`,
    ),
    view.snapshot,
  ].join('\n')
}

const isDesign = (error: string) => /^design:/.test(error)

function routeBlocks(routes: RouteReport[]): string[] {
  return routes.flatMap((route) => {
    const label = route.title ? `${route.path} «${route.title}»` : route.path
    if (route.note) return [`${label}: ${route.note}`]
    if (route.ok) return [`${label}: OK`]
    const errors = route.errors.map((error) => cleanError(error))
    return [
      `${label}: ${errors.length} error${errors.length === 1 ? '' : 's'}`,
      ...errors.map((error) => `  - ${error.replaceAll('\n', '\n    ')}`),
    ]
  })
}

export function formatReport(
  r: PreviewReport & { view?: PreviewView },
): string {
  const seen = new Set<string>()
  const routed = new Set(
    (r.routes ?? []).flatMap((route) => route.errors.map(cleanError)),
  )
  const design = reportErrors(r).filter(
    (error) => isDesign(error) && !routed.has(error),
  )
  const broken = !r.ok || r.empty || r.timedOut
  const failed = r.routes?.filter((route) => !route.ok).length ?? 0
  const lines = [
    !broken
      ? 'preview: OK, no errors.'
      : failed
        ? `preview: errors on ${failed} of ${r.routes!.length} routes.`
        : 'preview: errors.',
  ]
  if (r.routes) lines.push(...routeBlocks(r.routes))
  if (r.unchecked?.length)
    lines.push(
      r.routes
        ? `not checked: ${r.unchecked.join(', ')}; pass route to check one`
        : r.route
          ? `checked ${r.route} only; not checked: ${r.unchecked.join(', ')}. Call check_preview without a route to check them all.`
          : `not checked: ${r.unchecked.join(', ')}`,
    )
  if (r.empty) lines.push('the demo has no example.tsx yet')
  if (r.timedOut) lines.push('the preview did not finish loading within 15 s')
  for (const [kind, errors] of [
    ['build', r.buildErrors],
    ['runtime', r.runtimeErrors],
    ['console', r.consoleErrors],
  ] as const) {
    const unique = errors.map(cleanError).filter((error) => {
      if (!error || isDesign(error) || routed.has(error) || seen.has(error))
        return false
      seen.add(error)
      return true
    })
    if (unique.length)
      lines.push(
        `${kind} errors:\n${unique.map((error) => `- ${error}`).join('\n')}`,
      )
  }
  lines.push(...(r.info ?? []).map((note) => `info: ${note}`))
  if (broken) lines.push(ERROR_REMINDER)
  if (design.length)
    lines.push(
      `design:\n${design.map((error) => `- ${error.replace('design: ', '')}`).join('\n')}`,
    )
  if (r.view) lines.push(formatView(r.view))
  return lines.join('\n')
}

// Every error of a report, each prefixed with the route it was seen on when the report has routes.
export function reportErrorLines(r: PreviewReport): string[] {
  const routed = new Set(
    (r.routes ?? []).flatMap((route) => route.errors.map(cleanError)),
  )
  return [
    ...(r.routes ?? []).flatMap((route) =>
      route.errors.map((error) => `${route.path}: ${error}`),
    ),
    ...reportErrors(r).filter((error) => !routed.has(error)),
  ]
}
