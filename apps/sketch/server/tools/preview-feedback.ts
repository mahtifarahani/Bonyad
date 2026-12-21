import type { PreviewReport } from '../../shared/protocol.ts'

import { listDemoFiles } from '../demo-files.ts'
import { mountedFromEntry } from '../lint/provenance.ts'
import { cleanError, fixHint } from '../preview/error-text.ts'
import { ERROR_REMINDER, formatReport } from '../preview/report.ts'

export interface PreviewFeedbackDeps {
  demoOf(chatId: string): string
  // `static` asks for lint only: the written file is not imported by example.tsx yet.
  check(chatId: string, opts?: { static?: boolean }): Promise<PreviewReport>
}

export async function checkedReport(
  chatId: string,
  deps: PreviewFeedbackDeps,
): Promise<string> {
  const demo = deps.demoOf(chatId)
  const raw = await deps.check(chatId)
  const files = await listDemoFiles(demo)
  const hints = new Map<string, string>()
  for (const error of [
    ...raw.buildErrors,
    ...raw.runtimeErrors,
    ...raw.consoleErrors,
  ]) {
    const hint = fixHint(error, files)
    if (hint) hints.set(cleanError(error), hint)
  }
  const appendHints = (errors: string[]) =>
    errors.map((error) => {
      const hint = hints.get(cleanError(error))
      return hint ? `${error}\n${hint}` : error
    })
  return formatReport({
    ...raw,
    buildErrors: appendHints(raw.buildErrors),
    runtimeErrors: appendHints(raw.runtimeErrors),
    consoleErrors: appendHints(raw.consoleErrors),
    ...(raw.routes
      ? {
          routes: raw.routes.map((route) => ({
            ...route,
            errors: appendHints(route.errors),
          })),
        }
      : {}),
  })
}

const NOT_MOUNTED = 'not mounted yet; checked statically'

// `file` is the path inside the demo that was just written; a file nothing imports yet cannot
// change the page, so its check skips the browser.
export async function writeReport(
  chatId: string,
  deps: PreviewFeedbackDeps,
  file?: string,
): Promise<string> {
  try {
    if (
      file === undefined ||
      (await mountedFromEntry(deps.demoOf(chatId), file))
    )
      return await checkedReport(chatId, deps)
    const text = await checkedReport(chatId, {
      ...deps,
      check: (id) => deps.check(id, { static: true }),
    })
    return text.startsWith('preview: OK, no errors.')
      ? text.replace(
          'preview: OK, no errors.',
          `preview: ${NOT_MOUNTED}; no lint errors.`,
        )
      : `${NOT_MOUNTED}.\n${text}`
  } catch (error) {
    const message = (
      error instanceof Error ? error.message : String(error)
    ).split('\n')[0]
    return `preview: the check itself failed (${message}). Call check_preview again.\n\n${ERROR_REMINDER}`
  }
}
