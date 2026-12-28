// Generates and safely merges the marked Bonyad block in a panel's AGENTS.md.
import type { PackageManager } from './package-manager.js'
import type { ParsedLocale } from './scaffold-panel.js'

export const AGENTS_START = '<!-- bonyad:start -->'
export const AGENTS_END = '<!-- bonyad:end -->'

const EXEC: Record<PackageManager, string> = {
  npm: 'npx',
  pnpm: 'pnpm exec',
  yarn: 'yarn',
  bun: 'bunx',
}

export function agentsBlock(options: {
  title: string
  locale: ParsedLocale
  routing: 'file' | 'code'
  packageManager?: PackageManager
}): string {
  const exec = EXEC[options.packageManager ?? 'pnpm']
  const routesLine =
    options.routing === 'code'
      ? '- `src/router.ts` and `src/modules/<Feature>/routes.tsx`: code-based routes (`staticData`, `beforeLoad`, `validateSearch`, `loader`, `component`).'
      : '- `src/routes/`: thin file-based routes only (`staticData`, `beforeLoad`, `validateSearch`, `loader`, `component`).'

  return `${AGENTS_START}
# ${options.title} — Agent Guide

Built with **@bonyad/ravand** (TanStack Router, Query, Table, Form) and **@bonyad/ui** (shadcn on UI SDK, Tailwind CSS, \`@tabler/icons-react\`, \`tailwind-variants\`). Locale: \`${options.locale.providerLocale}\` (\`${options.locale.dir}\`).

## Where files go
${routesLine}
- \`src/modules/<Feature>/\`: \`Page.tsx\` (\`<Feature>Page\`), \`modules/<Sub>/Page.tsx\`, \`api.ts\` (only file calling the HTTP client), \`schemas.ts\`, \`constants.ts\`, \`types.ts\`, \`components/<Name>/<Name>.tsx\` + \`index.ts\`.
- \`src/modules/Panel/\`: \`auth.ts\`, \`errors.ts\`, shell components.
- \`src/mocks/\`: MSW mock API (active in dev and \`vite build --mode mock\`).
- Imports: subpaths only (\`@bonyad/ravand/<module>\`, \`@bonyad/ui/<name>\`); \`@/…\` across modules, relative paths inside one module. Use \`render\` prop, never \`asChild\`; logical RTL/LTR classes (\`ms-\`, \`ps-\`, \`start-\`, \`end-\`).

## Commands & checks
- Scaffold a feature: \`${exec} ravand add list form <Feature>\` (kinds: \`list\`, \`form\`, \`dialog\`, \`tabs\`).
- Verify before finishing:
  1. \`${exec} vite build\` (regenerates route tree)
  2. \`${exec} tsc --noEmit\`
  3. \`${exec} ravand check\` (intentional exception: \`// ravand-escape: <reason>\`)
  4. \`${exec} bonyad-ui doctor\`
  5. \`${exec} ravand smoke\` (opens routes and saves edit forms against the local mock API)
- Reference docs in \`node_modules\`: \`node_modules/@bonyad/ravand/dist/llms.txt\`, \`node_modules/@bonyad/ui/dist/llms.txt\`.
${AGENTS_END}
`
}

/**
 * Adds or refreshes ONLY the marked Bonyad block in an existing AGENTS.md.
 * Never overwrites content outside `<!-- bonyad:start --> ... <!-- bonyad:end -->`.
 */
export function mergeAgentsMd(
  existing: string,
  block: string,
):
  | { code: string; change: { from: string; to: string }; summary: string }
  | undefined {
  const startIdx = existing.indexOf(AGENTS_START)
  const endIdx = startIdx === -1 ? -1 : existing.indexOf(AGENTS_END, startIdx)
  const trimmedBlock = block.trimEnd()

  if (startIdx !== -1 && endIdx !== -1) {
    const oldBlock = existing.slice(startIdx, endIdx + AGENTS_END.length)
    if (oldBlock === trimmedBlock) return undefined
    const code =
      existing.slice(0, startIdx) +
      trimmedBlock +
      existing.slice(endIdx + AGENTS_END.length)
    return {
      code,
      change: { from: oldBlock, to: trimmedBlock },
      summary: 'refreshed the Bonyad block',
    }
  }

  const trimmed = existing.trimEnd()
  const code = trimmed ? `${trimmed}\n\n${block}` : block
  const anchor = trimmed.split('\n').at(-1) ?? ''
  return {
    code,
    change: {
      from: anchor,
      to: anchor ? `${anchor}\n\n${trimmedBlock}` : trimmedBlock,
    },
    summary: 'added the Bonyad block',
  }
}
