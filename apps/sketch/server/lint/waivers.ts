import type { PreviewReport } from '../../shared/protocol.ts'

import { errorKey, isLayoutError } from './provenance.ts'

export interface Waiver {
  key: string
  error: string
  quote: string
}

// The `design:` line a report printed, with any route prefix or bullet removed.
export function designLine(raw: string): string {
  const line = raw
    .trim()
    .replace(/^[-\s]+/, '')
    .replace(/^.*?: (?=(?:design|layout): )/, '')
  return /^(?:design|layout): /.test(line) ? line : `design: ${line}`
}

export const normaliseQuote = (text: string) =>
  text
    .replace(/[​-‍﻿]/g, '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, ' ')
    .trim()

export function acceptWaiver(
  error: string,
  quote: string,
  said: readonly string[],
  existing: readonly Waiver[],
): Waiver[] {
  const line = designLine(error)
  if (isLayoutError(line))
    throw new Error(
      'layout: errors are geometry defects and cannot be waived; fix them.',
    )
  const wanted = normaliseQuote(quote)
  if (
    wanted.length < 4 ||
    !said.some((text) => normaliseQuote(text).includes(wanted))
  )
    throw new Error(
      "The quote is not in the person's own messages. Only the person can lift a house rule: quote their exact words, or follow the rule.",
    )
  const key = errorKey(line)
  return existing.some((w) => w.key === key)
    ? [...existing]
    : [...existing, { key, error: line, quote }]
}

const waivedKey = (error: string, keys: ReadonlySet<string>) =>
  error.startsWith('design: ') && keys.has(errorKey(error))
    ? errorKey(error)
    : null

// Drops waived `design:` errors from every list and names each waived rule once in info.
export function applyWaivers<R extends PreviewReport>(
  report: R,
  waivers: readonly Waiver[],
): R {
  if (!waivers.length) return report
  const keys = new Set(waivers.map((w) => w.key))
  const hit = new Set<string>()
  const keep = (errors: string[]) =>
    errors.filter((error) => {
      const key = waivedKey(error, keys)
      if (key) hit.add(key)
      return !key
    })
  const next = {
    ...report,
    buildErrors: keep(report.buildErrors),
    runtimeErrors: keep(report.runtimeErrors),
    consoleErrors: keep(report.consoleErrors),
    ...(report.routes
      ? {
          routes: report.routes.map((route) => {
            const errors = keep(route.errors)
            return errors.length === route.errors.length
              ? route
              : {
                  ...route,
                  errors,
                  ok: route.ok || (!route.note && !errors.length),
                }
          }),
        }
      : {}),
  }
  if (!hit.size) return report
  const clean =
    !next.empty &&
    !next.timedOut &&
    !next.buildErrors.length &&
    !next.runtimeErrors.length &&
    !next.consoleErrors.length
  return {
    ...next,
    ok: report.ok || clean,
    info: [
      ...(report.info ?? []),
      ...waivers
        .filter((w) => hit.has(w.key))
        .map((w) => `waived by the person: ${w.key.replace('design: ', '')}`),
    ],
  }
}
