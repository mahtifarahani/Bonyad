import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as z from 'zod'

import { toolInput } from './arguments.js'
import { doctor, formatFindings } from './doctor.js'
import { closestIcons, installedIcons } from './icons.js'
import { INSTRUCTIONS } from './instructions.js'
import {
  knowledge,
  type UiComponent,
  type UiKnowledge,
  type UiType,
} from './knowledge.js'
import { findMissing, findTargets, type MissingComponent } from './search.js'

const text = (value: string) => ({
  content: [{ type: 'text' as const, text: value }],
})
const fail = (value: string) => ({ ...text(value), isError: true })
const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
}

const VERSION = (() => {
  try {
    return (
      JSON.parse(
        readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
      ) as { version: string }
    ).version
  } catch {
    return '0.0.0'
  }
})()

/** How many items one batched call answers. */
const MAX_BATCH = 10

/**
 * How large an answer of ui_get_component gets, in bytes: some clients cut or refuse longer ones.
 * Pages past it are named as left out, with the call that gets them.
 */
const MAX_BYTES = 12_000

/** The first `MAX_BATCH` items, and the rest to name in the answer. */
const splitBatch = (items: string[]) => ({
  batch: items.slice(0, MAX_BATCH),
  omitted: items.slice(MAX_BATCH),
})

/** The rest, with the exact call for it. */
const omittedNote = (tool: string, args: Record<string, unknown>) =>
  `## Left out\nThis answer is full. Next: ${tool}(${JSON.stringify(args)})`

/** The first sentence, on one line: a description's lines are wrapped in the source. */
const firstSentence = (description: string) =>
  (description.split('\n\n')[0] ?? '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[^.]\.)\s+(?=[A-Z`«])/)[0] ?? ''

function formatMissing({
  name,
  buildingBlocks,
  note,
}: Omit<MissingComponent, 'buildingBlocks'> & {
  buildingBlocks: { name: string }[]
}) {
  return [
    `There is no ${name} component in @bonyad/ui.`,
    buildingBlocks.length
      ? `Nearest building blocks: ${buildingBlocks.map((block) => block.name).join(', ')}.`
      : 'Nothing in it comes close: use a library.',
    ...(note ? [note] : []),
  ].join(' ')
}

function appendRavandHint(doc: string, component: UiComponent): string {
  if (!component.ravandField || doc.includes(component.ravandField)) return doc
  return `${doc.trimEnd()}\n\n- Ravand form field: \`${component.ravandField}\` (from \`@bonyad/ravand/form\`).\n`
}

/**
 * A page longer than one answer (`button`'s 20 examples) keeps its first sections, whole, and
 * names the others. The imports and shared data come first: every example needs them.
 */
function fitExamples(doc: string, name: string, room: number): string {
  if (Buffer.byteLength(doc) <= room) return doc
  const [head = '', ...sections] = doc.split(/^(?=## )/m)
  const needed = (section: string) =>
    /^## (?:Imports|Shared data and helpers)$/m.test(section)
  const kept = [head, ...sections.filter(needed)]
  let size = Buffer.byteLength(kept.join(''))
  const left: string[] = []
  for (const [i, section] of sections
    .filter((part) => !needed(part))
    .entries()) {
    size += Buffer.byteLength(section)
    if (i > 0 && (left.length || size > room)) {
      left.push(/^## (.*)$/m.exec(section)![1]!)
      continue
    }
    kept.push(section)
  }
  if (!left.length) return doc
  return `${kept
    .map((section) => section.trimEnd())
    .join(
      '\n\n',
    )}\n\n## Left out\nMore examples: ${left.join(', ')}. Next: ui_get_component(${JSON.stringify({ name, example: left[0] })}), one name per call.`
}

/**
 * A page as one of a batch: without what the server's instructions or the page itself say already,
 * the rare props, and (in larger batches) the example block so that up to 10 components fit in one answer.
 */
function batchPage(page: string, name: string, omitExample = false): string {
  const doc = page
    .replace(
      /^- UI SDK, not Radix or Base UI: [^,]*, never `asChild` or `nativeButton`\.\n/m,
      '',
    )
    .replace(/^## Notes\n\n(?=\n|## )/m, '')
    .replace(/^ {2}\/\/ rarely: .*\n/gm, '')
    .replace(/^- Type import: .*\n/m, '')
    .replace(/^- More examples: .*\n/m, '')
    .replace("; see @bonyad/ravand's `fields.md`", '')
    // The `Import:` line has them.
    .replace(
      new RegExp(`^import \\{[^}]*\\} from '@bonyad/ui/${name}'\\n`, 'gm'),
      '',
    )
  const [head, first, ...rest] = doc.split(/^## Example$/m)
  if (first === undefined) return doc
  if (omitExample) {
    return `${head.trimEnd()}\n\nExamples: \`ui_get_component({ name: "${name}", detail: "examples" })\`.\n`
  }
  if (rest.length === 0) return doc
  return `${head}## Example${first.trimEnd()}\n\n${rest.length} more: \`ui_get_component({ name: "${name}", detail: "examples" })\`.\n`
}

/** The locale helpers at a glance: one sentence, the signature and the examples of each. */
function compactLocaleLibDoc(k: UiKnowledge): string {
  const helpers = (k.locale ?? []).map((fn) =>
    [
      `// ${(fn.description.split(/(?<=\.)\s+(?=[A-Z])/)[0] ?? '').replace(/\s+/g, ' ')}`,
      fn.signature?.replace(/^export /, ''),
      ...fn.examples,
    ]
      .filter(Boolean)
      .join('\n'),
  )
  return [
    '# Locale helpers (`@bonyad/ui/lib/locale`)',
    '',
    'Formatting and direction helpers for any BCP 47 locale, outside React. In a component use `useLocale()` from `@bonyad/ui/locale`. Longer notes: `detail: "full"`.',
    '',
    '```ts',
    helpers.join('\n\n'),
    '```',
  ].join('\n')
}

/** The Persian helpers at a glance: one sentence, the signature and the examples of each. */
function compactPersianDoc(k: UiKnowledge): string {
  const helpers = k.persian.map((fn) =>
    [
      `// ${(fn.description.split(/(?<=\.)\s+(?=[A-Z])/)[0] ?? '').replace(/\s+/g, ' ')}`,
      fn.signature?.replace(/^export function /, ''),
      ...fn.examples,
    ]
      .filter(Boolean)
      .join('\n'),
  )
  return [
    '# Persian helpers (`@bonyad/ui/lib/persian`)',
    '',
    'Always `fa-IR` (Persian digits, Jalali dates, toman, plus `numberToWords` and `parseJalaliDate`). In a Persian UI, no Latin digit belongs inside Persian text (`formatNumber` for numbers, `toPersianDigits` for times, phones and codes). Outside Persian or in multi-language apps use `useLocale()` (`@bonyad/ui/locale`) or `@bonyad/ui/lib/locale`. Longer notes: `detail: "full"`.',
    '',
    '```ts',
    helpers.join('\n\n'),
    '```',
  ].join('\n')
}

function formatExamplesDoc(
  k: UiKnowledge,
  component: UiComponent,
): string | undefined {
  const dedicated = k.docs[`${component.name}.examples.md`]
  if (dedicated) return dedicated
  const base = k.docs[`${component.name}.md`]
  if (!base) return undefined
  const idx = base.indexOf('## Example')
  if (idx !== -1) {
    return `# ${component.title} — Examples\n\n${base.slice(idx)}`
  }
  return base
}

function formatNamedExample(
  component: UiComponent,
  exampleName: string,
): { ok: true; text: string } | { ok: false; text: string } {
  const sections = component.exampleSections
  if (sections && Object.keys(sections).length > 0) {
    const needle = exampleName.trim().toLowerCase()
    const entry = Object.entries(sections).find(
      ([key]) => key.toLowerCase() === needle,
    )
    if (entry) {
      const [key, code] = entry
      return {
        ok: true,
        text: `# ${component.title} — Example: ${key}\n\n\`\`\`tsx\n${code.trimEnd()}\n\`\`\`\n`,
      }
    }
    return {
      ok: false,
      text: `No example "${exampleName}" for "${component.name}". Available examples: ${Object.keys(sections).join(', ')}.`,
    }
  }
  return {
    ok: false,
    text: `Component "${component.name}" has no indexed named examples. Pass detail: "examples" for full examples.`,
  }
}

function typeDoc(type: UiType): string {
  const from = type.importPath
    ? `import type { ${type.name} } from '${type.importPath}'`
    : 'not exported: pass the values inline'
  return [
    `# ${type.name}`,
    '',
    `A type${type.usedBy.length ? ` of ${type.usedBy.map((name) => `\`${name}\``).join(', ')}` : ''} (${from}).${type.description ? ` ${type.description}` : ''}`,
    '',
    '```ts',
    type.signature.replace(/^export /, ''),
    '```',
  ].join('\n')
}

type ResolvedTarget =
  | { kind: 'helper'; name: 'lib-locale' | 'persian' | 'theme'; doc: string }
  | { kind: 'component'; component: UiComponent }
  | { kind: 'doc'; name: string; doc: string }

function resolveComponentOrHelper(
  k: UiKnowledge,
  rawName: string,
): ResolvedTarget | undefined {
  const raw = rawName.trim()
  if (!raw) return undefined
  const lower = raw.toLowerCase()
  const wanted = raw
    .replace(/^@bonyad\/ui\//, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()

  if (
    wanted === 'lib/locale' ||
    wanted === 'lib-locale' ||
    wanted === 'locale-helpers' ||
    k.locale?.some((fn) => fn.name.toLowerCase() === lower)
  ) {
    const doc = k.docs['lib-locale.md']
    if (doc) return { kind: 'helper', name: 'lib-locale', doc }
  }
  if (
    wanted === 'persian' ||
    wanted === 'lib/persian' ||
    k.persian.some((fn) => fn.name.toLowerCase() === lower)
  ) {
    const doc = k.docs['persian.md']
    if (doc) return { kind: 'helper', name: 'persian', doc }
  }
  if (wanted === 'theme') {
    const doc = k.docs['theme.md']
    if (doc) return { kind: 'helper', name: 'theme', doc }
  }

  const byName = k.components.find((c) => c.name === wanted)
  if (byName) return { kind: 'component', component: byName }

  const byExport = k.components.find(
    (c) =>
      c.exports.some((e) => e.toLowerCase() === lower) ||
      c.valueExports?.some((e) => e.toLowerCase() === lower) ||
      c.typeExports?.some((e) => e.toLowerCase() === lower),
  )
  if (byExport) return { kind: 'component', component: byExport }

  const type = k.types?.find((entry) => entry.name.toLowerCase() === lower)
  if (type) return { kind: 'doc', name: type.name, doc: typeDoc(type) }

  // `SheetPrimitive.Root.Props`: UI SDK's own part, whose props go through the component.
  const primitive = /^(\w+)Primitive(?:\.|$)/.exec(raw)?.[1]
  const wrapper =
    primitive &&
    k.components
      .filter((c) => raw.toLowerCase().startsWith(c.name.replaceAll('-', '')))
      .sort((a, b) => b.name.length - a.name.length)[0]
  if (wrapper)
    return {
      kind: 'doc',
      name: raw,
      doc: `# ${raw}\n\nUI SDK's own part under \`${wrapper.name}\`, not an export of @bonyad/ui. Its props go straight to the parts of \`${wrapper.importPath}\`: ui_get_component({ name: "${wrapper.name}" }).`,
    }

  const directDoc = k.docs[`${wanted}.md`]
  if (directDoc) return { kind: 'doc', name: wanted, doc: directDoc }

  return undefined
}

const findMatchSchema = z.object({
  name: z.string(),
  kind: z.enum(['shadcn', 'addition', 'helper']),
  importPath: z.string(),
  description: z.string(),
  score: z.number(),
  reasons: z.array(z.string()),
  note: z.string().optional(),
  weak: z
    .boolean()
    .optional()
    .describe('Only part of the need fits: a guess to check, not an answer'),
})

const findOutputSchema = {
  results: z.array(
    z.object({
      need: z.string(),
      matches: z.array(findMatchSchema),
      missing: z
        .object({
          name: z.string(),
          buildingBlocks: z.array(
            z.object({ name: z.string(), importPath: z.string() }),
          ),
          note: z.string().optional(),
        })
        .optional()
        .describe(
          'Set when @bonyad/ui has no such component, with what to build it from',
        ),
    }),
  ),
  omitted: z
    .array(z.string())
    .optional()
    .describe('Needs past the first 10, not searched: send them again'),
}

const doctorFindingSchema = z.object({
  level: z.enum(['ok', 'warn', 'error']),
  check: z.string(),
  message: z.string(),
  file: z.string().optional(),
  line: z.number().optional(),
  fix: z.string().optional(),
})

const doctorOutputSchema = {
  errors: z.number().int().nonnegative(),
  warnings: z.number().int().nonnegative(),
  findings: z.array(doctorFindingSchema),
}

export function createServer(): McpServer {
  const server = new McpServer(
    { name: 'bonyad-ui', version: VERSION },
    { instructions: INSTRUCTIONS },
  )
  const k = knowledge()
  const categories = [
    ...new Set(k.components.map((component) => component.category)),
  ]

  server.registerTool(
    'ui_list_components',
    {
      title: 'List @bonyad/ui components',
      description:
        'List @bonyad/ui components by category (name, kind, one-line purpose), plus helper pages ("lib-locale", "persian", "theme"). Filter by kind or category; pass includeRules: true to also list all rules.',
      inputSchema: toolInput('ui_list_components', {
        kind: z
          .enum(['shadcn', 'addition'])
          .optional()
          .describe('Only raw shadcn components or only Bonyad additions'),
        category: (categories.length
          ? z.enum(categories as [string, ...string[]])
          : z.string()
        )
          .optional()
          .describe('Filter by component category'),
        includeRules: z
          .boolean()
          .default(false)
          .optional()
          .describe(
            'Include the full rules section (defaults to false; core rules are in server instructions)',
          ),
      }),
      annotations: readOnly,
    },
    ({ kind, category, includeRules }) => {
      const components = k.components.filter(
        (component) =>
          (!kind || component.kind === kind) &&
          (!category || component.category === category),
      )
      const byCategory = Map.groupBy(
        components,
        (component) => component.category,
      )
      const lines: string[] = [
        ...[...byCategory].flatMap(([cat, list]) => [
          `## ${cat}`,
          ...list.map(
            (c) => `- ${c.name} (${c.kind}): ${firstSentence(c.description)}`,
          ),
          '',
        ]),
      ]
      if (!category) {
        lines.push(
          '## Helpers',
          '- lib-locale: createFormatters, localeDirection, moneyUnit, ISO dates (@bonyad/ui/lib/locale)',
          '- persian: Persian-only helpers (fa-IR digits, money, Jalali dates, numberToWords) (@bonyad/ui/lib/persian)',
          '- theme: dark mode, colour tokens and re-branding',
          '',
        )
      }
      if (includeRules) {
        lines.push('## Rules', ...k.rules.map((rule) => `- ${rule}`))
      }
      return text(lines.join('\n').trimEnd())
    },
  )

  server.registerTool(
    'ui_get_component',
    {
      title: 'Get @bonyad/ui component(s)',
      description:
        'The API of up to 10 components in one call (12 kB): imports, variants, parts, props (and an example for 1–4 names; pass detail: "examples" for more). Takes a component ("date-picker"), any export or type name ("CardHeader", "UiStrings", "formatMoney"), a Tabler icon name ("IconTriangleAlert"), and the helper pages "locale", "lib-locale", "persian" and "theme". What does not fit is named at the end, with the call that gets it.',
      inputSchema: toolInput('ui_get_component', {
        name: z
          .string()
          .optional()
          .describe(
            'Single component or helper name, e.g. "button", "date-picker", "LocaleProvider", "createFormatters", "formatMoney", "persian", "theme"',
          ),
        names: z
          .array(z.string())
          .optional()
          .describe(
            'Up to 10 component or helper names; more are not answered. An answer holds 12 kB (up to 10 compact components) and ends with the call for the rest',
          ),
        detail: z
          .enum(['compact', 'examples', 'full'])
          .default('compact')
          .optional()
          .describe(
            'compact (default): concise API + short example; examples: full usage patterns; full: compact + all examples. For "lib-locale", "persian" and "theme", full is the whole page and every token value',
          ),
        example: z
          .string()
          .optional()
          .describe('Fetch a specific named example section when available'),
      }),
      annotations: readOnly,
    },
    ({ name, names, detail = 'compact', example }) => {
      const requested = [...(name ? [name] : []), ...(names ?? [])]
      if (requested.length === 0) {
        return fail(
          'Provide "name" or "names" (1-10 component or helper names).',
        )
      }
      const { batch, omitted } = splitBatch(requested)

      const foundDocs: string[] = []
      const errors: string[] = []
      const tooLong: string[] = []
      let size = 0
      const add = (raw: string, page: string) => {
        const bytes = Buffer.byteLength(page)
        // Once one is left out so are the ones after it: the answer keeps the order asked for.
        if (
          tooLong.length ||
          (foundDocs.length > 0 && size + bytes > MAX_BYTES)
        ) {
          tooLong.push(raw)
          return
        }
        size += bytes
        foundDocs.push(page)
      }

      for (const raw of batch) {
        const resolved = resolveComponentOrHelper(k, raw)
        if (!resolved) {
          if (/^(?:cn|tv)$/i.test(raw)) {
            errors.push(
              `"${raw}" is not a @bonyad/ui export: import { ${raw.toLowerCase()} } from 'tailwind-variants'.`,
            )
            continue
          }
          if (/^Icon[A-Z]/.test(raw)) {
            const here = dirname(fileURLToPath(import.meta.url))
            const icons =
              installedIcons(process.cwd()) ??
              installedIcons(here) ??
              installedIcons(resolve(here, '../../ui'))
            if (icons?.has(raw)) {
              add(
                raw,
                `# ${raw}\n\nTabler icon: \`import { ${raw} } from '@tabler/icons-react'\`.`,
              )
              continue
            }
            const close = icons ? closestIcons(raw, icons) : []
            errors.push(
              close.length
                ? `"${raw}" is not in @tabler/icons-react. Closest Tabler icons: ${close.join(', ')}.`
                : `"${raw}" is not in @tabler/icons-react.`,
            )
            continue
          }
          // `TreeView` is searched as "Tree View".
          const words = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
          const missing = findMissing(k, words)
          if (missing) {
            errors.push(`No component "${raw}". ${formatMissing(missing)}`)
            continue
          }
          const suggestions = findTargets(k, words, 3).map((m) => m.target.name)
          errors.push(
            `No component "${raw}".${suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''} Describe the need with ui_find_component, or see all with ui_list_components.`,
          )
          continue
        }

        if (resolved.kind === 'helper' || resolved.kind === 'doc') {
          const page =
            resolved.name === 'persian' && detail === 'compact'
              ? compactPersianDoc(k)
              : resolved.name === 'lib-locale' && detail === 'compact'
                ? compactLocaleLibDoc(k)
                : resolved.doc.trimEnd()
          // Two helpers of one page (`formatMoney`, `formatDate`) get it once.
          if (foundDocs.includes(page)) continue
          const tokens = k.docs['theme-tokens.md']
          add(
            raw,
            resolved.name === 'theme' && detail !== 'compact' && tokens
              ? `${page}\n\n---\n\n${tokens.trimEnd()}`
              : page,
          )
          continue
        }

        const { component } = resolved
        if (example) {
          const section = formatNamedExample(component, example)
          if (section.ok) add(raw, section.text.trimEnd())
          else errors.push(section.text)
          continue
        }

        if (detail === 'examples') {
          const examplesDoc = formatExamplesDoc(k, component)
          if (examplesDoc)
            add(
              raw,
              fitExamples(examplesDoc.trimEnd(), component.name, MAX_BYTES),
            )
          else errors.push(`No examples found for "${component.name}".`)
          continue
        }

        const baseDoc = k.docs[`${component.name}.md`] ?? ''
        if (detail === 'full') {
          const page = appendRavandHint(baseDoc, component).trimEnd()
          const examples = k.docs[`${component.name}.examples.md`]?.trimEnd()
          add(
            raw,
            examples
              ? `${page}\n\n${fitExamples(examples, component.name, Math.max(MAX_BYTES - Buffer.byteLength(page), 0))}`
              : page,
          )
          continue
        }

        const doc =
          batch.length > 1
            ? batchPage(baseDoc, component.name, batch.length > 4)
            : baseDoc
        add(raw, appendRavandHint(doc, component).trimEnd())
      }

      const remaining = [...tooLong, ...omitted]
      const leftOut = remaining.length
        ? [
            omittedNote('ui_get_component', {
              names: remaining,
              ...(detail === 'compact' ? {} : { detail }),
              ...(example ? { example } : {}),
            }),
          ]
        : []
      if (foundDocs.length === 0) {
        return fail([errors.join('\n'), ...leftOut].join('\n\n'))
      }

      const notFound = errors.length
        ? [`## Not found\n${errors.map((e) => `- ${e}`).join('\n')}`]
        : []
      return text([...foundDocs, ...notFound, ...leftOut].join('\n\n---\n\n'))
    },
  )

  server.registerTool(
    'ui_find_component',
    {
      title: 'Find @bonyad/ui component(s)',
      description:
        'Finds the component for each need, best first (English, Persian or Finglish; up to 10 in needs[]). When there is no such component it says so and names the parts to build it from; when it is not sure it says that too.',
      inputSchema: toolInput('ui_find_component', {
        need: z
          .string()
          .optional()
          .describe(
            'What a UI element must do, e.g. "pick a delivery date", "searchable dropdown", "مبلغ"',
          ),
        needs: z
          .array(z.string())
          .optional()
          .describe(
            'Up to 10 needs, one per screen element; more are not searched: send them in a second call',
          ),
        limit: z.number().int().min(1).max(10).optional(),
      }),
      outputSchema: findOutputSchema,
      annotations: readOnly,
    },
    ({ need, needs, limit }) => {
      const queries = [...(need ? [need] : []), ...(needs ?? [])]
      if (queries.length === 0) {
        return fail('Provide "need" or "needs" (1-10 descriptions).')
      }
      const { batch, omitted } = splitBatch(queries)
      const max = limit ?? 5
      const results = batch.map((query) => {
        const matches = findTargets(k, query, max).map(
          ({ target, score, reasons, weak, note }) => ({
            name: target.name,
            kind: target.kind,
            importPath: target.importPath,
            description: firstSentence(target.description),
            score,
            reasons,
            ...(weak ? { weak } : {}),
            ...(note ? { note } : {}),
          }),
        )
        const missing = findMissing(k, query)
        return {
          need: query,
          matches,
          ...(missing
            ? {
                missing: {
                  ...missing,
                  buildingBlocks: missing.buildingBlocks.map(
                    ({ name, importPath }) => ({ name, importPath }),
                  ),
                },
              }
            : {}),
        }
      })

      const formatResult = ({
        need: query,
        matches,
        missing,
      }: (typeof results)[number]) => {
        const list = matches.map(
          (match, index) =>
            `${index + 1}. ${match.name} — import from '${match.importPath}'\n   ${match.note ?? match.description}`,
        )
        if (missing) {
          return [
            formatMissing(missing),
            ...missing.buildingBlocks.map(
              (block) => `- ${block.name}: import from '${block.importPath}'`,
            ),
            ...(list.length ? ['Also named in this need:', ...list] : []),
          ].join('\n')
        }
        if (!list.length)
          return `Nothing in @bonyad/ui matches "${query}". Say what it does in other words ("choose one from a list"), or call ui_list_components({}). Forms, tables, pages and menus of a Ravand app: ravand_find.`
        if (matches.every((match) => match.weak))
          list.unshift(
            `Not sure about "${query}": only part of it fits. The closest candidates; read one with ui_get_component before using it.`,
          )
        return list.join('\n')
      }

      const rendered =
        results.length === 1
          ? formatResult(results[0]!)
          : results.map((r) => `## ${r.need}\n${formatResult(r)}`).join('\n\n')

      return {
        ...text(
          omitted.length
            ? `${rendered}\n\n${omittedNote('ui_find_component', { needs: omitted, ...(limit ? { limit } : {}) })}`
            : rendered,
        ),
        structuredContent: {
          results,
          ...(omitted.length ? { omitted } : {}),
        },
      }
    },
  )

  server.registerTool(
    'ui_doctor',
    {
      title: "Check an app's @bonyad/ui setup",
      description:
        'Checks an app folder (its source in src/ or app/, or srcDir): dependency, stylesheet import (no extra tailwindcss), <html lang dir>, matching DirectionProvider/LocaleProvider/RavandProvider direction and locale (plus missing strings warning for non-fa/en locales), valid @bonyad/ui/<name> subpaths, render vs asChild, Tabler icons and that every name imported from them or from @bonyad/ui/<name> exists, tailwind-variants, logical RTL/LTR classes, theme tokens (no hex or palette colours), Latin digits inside Persian text (also in mock data), bar charts drawn with CSS, icon-only buttons without an accessible name, parts that crash inside the wrong overlay or without their group, copied shadcn components.',
      inputSchema: toolInput('ui_doctor', {
        appDir: z
          .string()
          .optional()
          .describe('Absolute path of the app (the folder with package.json)'),
        dir: z.string().optional().describe('Alias for appDir'),
        srcDir: z
          .string()
          .optional()
          .describe(
            'Source folder, relative to appDir or absolute (e.g. "app" for React Router or Next.js). Default: src, else app',
          ),
        files: z
          .array(z.string())
          .optional()
          .describe(
            'Optional list of source paths (relative to appDir) to lint instead of scanning all files',
          ),
      }),
      outputSchema: doctorOutputSchema,
      annotations: readOnly,
    },
    ({ appDir, dir, srcDir, files }) => {
      const target = appDir ?? dir
      if (!target)
        return fail(
          'Pass appDir (or dir): absolute path of the app (the folder with package.json).',
        )
      try {
        const findings = doctor(resolve(target), {
          ...(files ? { files } : {}),
          ...(srcDir !== undefined ? { srcDir } : {}),
        })
        const errors = findings.filter((f) => f.level === 'error').length
        const warnings = findings.filter((f) => f.level === 'warn').length
        return {
          ...text(formatFindings(findings)),
          structuredContent: { errors, warnings, findings },
        }
      } catch (error) {
        return fail(String(error instanceof Error ? error.message : error))
      }
    },
  )

  return server
}
