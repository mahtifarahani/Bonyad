// ravand_get_api: one export, form field, module index or route metadata, and how they are put
// together in one answer that a client does not cut.
import {
  fieldBindings,
  knowledge,
  STATIC_DATA_SUMMARY,
  type RavandExport,
  type RavandFieldBinding,
  type RavandKnowledge,
} from './knowledge.js'
import { distance, fold } from './match.js'

/** How many names one call answers. */
export const MAX_NAMES = 10
/**
 * How large one answer gets, in bytes: some clients cut or refuse a longer one. What doesn't fit is
 * named at the end, with the call that gets it.
 */
export const MAX_BYTES = 12_000

export interface ApiAnswer {
  text: string
  isError?: boolean
}

const fence = (code: string, lang = 'ts') =>
  `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``

const nextCall = (names: string[]) => {
  const later = names.slice(MAX_NAMES)
  return `Call ravand_get_api(${JSON.stringify({ names: names.slice(0, MAX_NAMES) })})${later.length ? `, then the same for ${later.join(', ')}` : ''}.`
}

/**
 * Joins the sections that fit, whole and in order, and names the rest with the call `next` gives.
 * The first one always stays.
 */
export function fitSections(
  sections: { name: string; text: string }[],
  omitted: string[] = [],
  next = nextCall,
  max = MAX_BYTES,
): string {
  let size = 0
  const end = sections.findIndex(({ text }, i) => {
    size += Buffer.byteLength(text)
    return i > 0 && size > max
  })
  const kept = end === -1 ? sections : sections.slice(0, end)
  const left = [
    ...sections.slice(kept.length).map(({ name }) => name),
    ...omitted,
  ]
  return [
    ...kept.map(({ text }) => text),
    ...(left.length
      ? [
          `## Left out\n\n${left.length} not in this answer, which is full: ${left.join(', ')}. ${next(left)}`,
        ]
      : []),
  ].join('\n\n')
}

/** Splits at the commas that are not inside brackets. */
function splitTop(list: string): string[] {
  const parts = ['']
  let depth = 0
  for (const [i, c] of [...list].entries()) {
    if ('{([<'.includes(c)) depth++
    else if ('})]'.includes(c) || (c === '>' && list[i - 1] !== '=')) depth--
    if (c === ',' && depth === 0) parts.push('')
    else parts[parts.length - 1] += c
  }
  return parts.map((part) => part.trim()).filter(Boolean)
}

/** The text between the bracket at `open` and the one that closes it. */
function inside(text: string, open: number): string {
  let depth = 0
  for (let i = open; i < text.length; i++) {
    if ('{(['.includes(text[i]!)) depth++
    else if ('})]'.includes(text[i]!) && --depth === 0)
      return text.slice(open + 1, i)
  }
  return text.slice(open + 1)
}

const stripComments = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\/;?|\/\/.*$/gm, '')

/** The own members of a props type, and the components whose props it takes too. */
function propsOfType(signature: string): string[] {
  const code = stripComments(signature)
  const members = [
    ...code.matchAll(/^( +)(?:readonly )?'?([\w-]+)'?(\??):\s*(.+)$/gm),
  ]
  // The source is formatted, so the outermost members have the smallest indent.
  const indent = Math.min(...members.map((match) => match[1]!.length))
  return [
    ...new Set([
      ...members
        .filter((match) => match[1]!.length === indent)
        .map((match) => {
          const name = match[2]!
          const type = match[4]!.trim()
          // Keep function-child signatures visible in the outline (e.g. DataTableSelectionBar).
          if (name === 'children' && /^\(.*=>/.test(type)) {
            return `children: ${type.replace(/\s+/g, ' ')}`
          }
          return name
        }),
      ...[
        ...code.matchAll(/ComponentProps<\s*typeof (?:Ui(?=[A-Z]))?(\w+)/g),
      ].map((match) => `…${match[1]} props`),
      ...(code.includes('FieldOptions')
        ? ['label', 'description', 'required']
        : []),
    ]),
  ]
}

/**
 * An export in one line, for an index: `BooleanCell { yes, no }`, `useTableSearch(route, schema)`.
 * With the names of the props in sight, nobody has to guess `confirmText` for `confirmLabel`.
 */
export function outline(entry: RavandExport, siblings: RavandExport[]): string {
  const type = siblings.find((other) => other.name === `${entry.name}Props`)
  const signature = stripComments(entry.signature ?? '')
  const open = signature.search(/^export (?:async )?function/)
  const list =
    open === 0
      ? inside(signature, signature.indexOf('(', signature.indexOf(entry.name)))
      : ''
  const component = /^[A-Z]/.test(entry.name)
  const own =
    component && list.startsWith('{')
      ? splitTop(inside(list, 0))
          .filter((part) => !part.startsWith('...'))
          .map((part) => /^[\w$]+/.exec(part)?.[0] ?? '')
      : []
  const fromType = type ? propsOfType(type.signature ?? '') : []
  const typedNames = new Set(
    fromType.filter((p) => p.includes(':')).map((p) => p.split(':')[0]!),
  )
  const props = [
    ...new Set([...own.filter((name) => !typedNames.has(name)), ...fromType]),
  ].filter(Boolean)
  const { context } = entry
  const name = context ? `${context.prefix}.${entry.name}` : entry.name
  const gets = context ? ` (${context.gets})` : ''
  if (props.length) return `\`${name}\` { ${props.join(', ')} }${gets}`
  if (open !== 0 || component) return `\`${name}\`${gets}`
  const params = splitTop(list).map((part) =>
    // What a callback gets: the row's data, or TanStack's `Row`?
    /^\w+\??: \(.*=>/s.test(part)
      ? part.replace(/\s+/g, ' ')
      : part.startsWith('{')
        ? `{ ${splitTop(inside(part, 0))
            .map((member) => /^[\w$.]+/.exec(member)?.[0])
            .join(', ')} }`
        : (/^[\w$.]+\??/.exec(part)?.[0] ?? part),
  )
  return `\`${entry.name}(${params.join(', ')})\``
}

/** The API first (signature, props, examples), then the prose. */
export function formatExport(
  entry: RavandExport,
  siblings: RavandExport[] = [],
  brief = false,
): string {
  const examples = brief ? entry.examples.slice(0, 1) : entry.examples
  const more = entry.examples.length - examples.length
  const props =
    !entry.typeOnly &&
    siblings.find((other) => other.name === `${entry.name}Props`)
  return [
    `### ${entry.name} — import { ${entry.typeOnly ? 'type ' : ''}${entry.name} } from '@bonyad/ravand/${entry.module}'`,
    entry.context?.usage,
    entry.signature && fence(entry.signature),
    props && props.signature && fence(props.signature),
    ...examples.map((example) => fence(example, 'tsx')),
    more > 0 &&
      `${more} more: ravand_get_api(${JSON.stringify({ name: entry.name })})`,
    entry.description,
    entry.usedInRecipes?.length
      ? `Recipes that use it: ${entry.usedInRecipes.map((slug) => `ravand_get_recipe ${JSON.stringify({ slug })}`).join(', ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n')
}

/** What people look for here and is another package's, by lower-case name. */
const COMPANION_APIS: Record<string, string> = {
  queryoptions:
    "### queryOptions — import { queryOptions } from '@tanstack/react-query'\n\nTanStack Query's query options helper (used in `modules/<Feature>/api.ts`, passed to `useQuery` / `useSuspenseQuery` / `ensureQueryData`). Not exported by `@bonyad/ravand`.",
  mutationoptions:
    "### mutationOptions — import { mutationOptions } from '@tanstack/react-query'\n\nTanStack Query's mutation options helper (used in `modules/<Feature>/api.ts`). Ravand augments its `meta` via `RavandMutationMeta` (`{ successMessage, errorMessage, invalidates }`, handled by `createQueryClient`).",
  usehotkey:
    "### useHotkey — import { useHotkey } from '@tanstack/react-hotkeys'\n\nTanStack Hotkeys' hook (mounted by `RavandProvider`). Pass `{ meta: { name } }` so shortcuts appear in `?` and `CommandPalette`; reuse `ravandHotkeys` from `@bonyad/ravand/app`. A list's \"new\" button needs none: `CreateButton` (`@bonyad/ravand/layouts`) has `C`.",
  createfileroute:
    "### createFileRoute — import { createFileRoute } from '@tanstack/react-router'\n\nTanStack Router's file-route factory. Ravand augments its `staticData` option (call `ravand_get_api({ name: 'staticData' })`). Run `vite build` (or dev server) before `tsc --noEmit` to update `src/routeTree.gen.ts`.",
  getrouteapi:
    "### getRouteApi — import { getRouteApi } from '@tanstack/react-router'\n\nReads a route's typed `useSearch()`, `useParams()`, and `useNavigate()` inside `modules/<Feature>/Page.tsx` without importing the route file. Pass the route ID (e.g. `'/(app)/orders/'`).",
  uistrings:
    "### UiStrings — the keys of `uiStrings`\n\nThe texts of the @bonyad/ui components. Call ui_get_component({ name: 'UiStrings' }) on the bonyad-ui server; Ravand's own texts are `RavandStrings`.",
  uselocale:
    '### useLocale — import { useLocale } from \'@bonyad/ui/locale\'\n\nReturns `{ locale, currency, formatNumber, formatMoney, formatDate, formatRelative, formatDigits }` from the nearest `RavandProvider` / `LocaleProvider`. For non-Persian panels, set `currency` (e.g. `currency="USD"`) on `<RavandProvider>` so `formatMoney` formats currency symbols and decimals.',
}

export function createApi(k: RavandKnowledge) {
  const all = k.modules.flatMap((module) => module.exports)
  const fields = fieldBindings(k)

  function fieldRow(field: RavandFieldBinding) {
    const cells = [
      `\`field.${field.name}\``,
      field.uiImport ? `\`${field.uiImport}\`` : field.uiComponent,
      field.valueFormat
        ? `${field.valueType}: ${field.valueFormat}`
        : field.valueType,
      field.extraProps?.join(', '),
    ]
    return `| ${cells.map((cell) => cell?.replaceAll('|', '\\|').replace(/\s+/g, ' ') || '—').join(' | ')} |`
  }

  /** The component of @bonyad/ui a name belongs to: `CardHeader` → `card`. */
  function uiComponent(name: string): string | undefined {
    const compact = fold(name).replaceAll(' ', '')
    return Object.keys(k.uiNames ?? {})
      .filter((id) => {
        const part = id.replaceAll('-', '')
        return (
          part === compact || (/^[A-Z]/.test(name) && compact.startsWith(part))
        )
      })
      .sort((a, b) => b.length - a.length)[0]
  }

  /** `brief`: one of several names, so an inexact one gets a few matches and `fields` no examples. */
  return function api(
    name: string,
    includeTypes = false,
    brief = false,
  ): ApiAnswer {
    // Agents ask for bound components the way code uses them: cell.DateCell, table.DataTable.
    const requested = name
      .trim()
      .replace(/^@bonyad\/ravand\//i, '')
      .replace(/^(?:cell|header|table|form)\.(?=[A-Z])/, '')
    const query = requested.toLowerCase()

    const module = k.modules.find((entry) => entry.name === requested)
    if (module) {
      const head = `# ${module.importPath}\n\n${module.summary}`.trim()
      if (includeTypes)
        return {
          text: fitSections([
            { name: module.name, text: head },
            ...module.exports.map((entry) => ({
              name: entry.name,
              text: formatExport(entry),
            })),
          ]),
        }
      return {
        text: [
          head,
          module.exports
            .filter(
              (entry) =>
                !entry.typeOnly &&
                // `SelectField` is what `field.Select` renders.
                !fields.some((bound) => entry.name === `${bound.name}Field`),
            )
            .map((entry) => `- ${outline(entry, module.exports)}`)
            .join('\n'),
          `Types and examples: ravand_get_api({ names: [up to ${MAX_NAMES} of these] }).${module.name === 'form' ? ' The inputs are field.<Name>: name "fields".' : ''}`,
        ].join('\n\n'),
      }
    }

    if (COMPANION_APIS[query]) return { text: COMPANION_APIS[query] }

    if (query === 'staticdata' || query === 'staticdatarouteoption')
      return {
        text:
          k.docs['staticData.md'] ??
          [
            '## Route staticData',
            k.staticData?.description || STATIC_DATA_SUMMARY,
            k.staticData && fence(k.staticData.signature),
          ]
            .filter(Boolean)
            .join('\n\n'),
      }

    if (/^fields?(?:\.\*)?$/.test(query)) {
      const page = k.docs['fields.md']
      if (!page)
        return {
          text: [
            '## Form fields',
            '| Binding | UI component | Value | Extra props |',
            '| --- | --- | --- | --- |',
            ...fields.map(fieldRow),
          ].join('\n'),
        }
      if (!brief)
        return {
          text: fitSections(
            page.split(/^(?=## field\.)/m).map((part) => ({
              name: /^## (field\.\w+)/.exec(part)?.[1] ?? 'fields',
              text: part.trimEnd(),
            })),
          ),
        }
      return {
        text: `${page.split(/^## field\./m)[0]!.trimEnd()}\n\nAn example and the props of one: name "field.Select".`,
      }
    }
    const field = fields.find(
      (entry) =>
        `field.${entry.name.toLowerCase()}` === query ||
        entry.name === requested,
    )
    if (field) {
      const props = all.find(
        (entry) =>
          entry.module === 'form' &&
          entry.name.toLowerCase() === `${field.name.toLowerCase()}props`,
      )
      // Its section of the page has the example.
      const section = k.docs['fields.md']
        ?.split(/^(?=## )/m)
        .find((part) => part.startsWith(`## field.${field.name}\n`))
        ?.split('\n')
        .slice(1)
        .join('\n')
        .trim()
      return {
        text: [
          `### field.${field.name} — inside \`<form.AppField name="…">{(field) => <field.${field.name} label="…" />}</form.AppField>\`, no import`,
          [
            '| Binding | UI component | Value | Extra props |',
            '| --- | --- | --- | --- |',
            fieldRow(field),
          ].join('\n'),
          'Also `label`, `description` and `required`; other props go to the input.',
          props?.signature && `\`${props.name}\`:\n\n${fence(props.signature)}`,
          section ?? field.description,
        ]
          .filter(Boolean)
          .join('\n\n'),
      }
    }

    const matches = all
      .map((entry) => {
        const lower = entry.name.toLowerCase()
        const score =
          lower === query
            ? 4
            : lower.startsWith(query)
              ? 3
              : lower.includes(query)
                ? 2
                : Number(
                    entry.module.toLowerCase().includes(query) ||
                      entry.description.toLowerCase().includes(query),
                  )
        return { entry, score }
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
    const exact = matches.filter(({ score }) => score === 4)
    if (exact.length)
      return {
        text: exact
          .map(({ entry }) => formatExport(entry, all, brief))
          .join('\n\n'),
      }

    const type = k.types?.find((entry) => entry.name.toLowerCase() === query)
    if (type)
      return {
        text: [
          `### ${type.name} — a type of ${type.usedBy.join(', ')}, not exported: pass the values inline`,
          fence(type.signature),
          type.description,
        ]
          .filter(Boolean)
          .join('\n\n'),
      }

    const ui = uiComponent(requested)
    if (ui)
      return {
        text: `"${name}" is not Ravand's: it is in @bonyad/ui/${ui}. Call ui_get_component({ name: "${ui}" }) on the bonyad-ui server.`,
      }

    const named = matches.filter(({ score }) => score >= 2)
    const ranked = brief && named.length ? named : matches
    const limit = brief ? 4 : 12
    if (ranked.length) {
      const more = ranked.slice(limit).map(({ entry }) => entry.name)
      return {
        text: [
          `No export is called "${name}". ${more.length ? `Showing ${limit} of ${ranked.length} matches` : 'These mention it'}:`,
          ...ranked.slice(0, limit).map(({ entry }) => formatExport(entry)),
          more.length ? `More: ${more.slice(0, 20).join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
      }
    }

    const suggestions = [
      ...all.map((entry) => entry.name),
      ...k.modules.map((entry) => entry.name),
      ...fields.map((entry) => `field.${entry.name}`),
      'fields',
      'staticData',
    ]
      .map((id) => ({ id, distance: distance(query, id.toLowerCase(), 40) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3)
      .map(({ id }) => id)
    return {
      text: `No export matches "${name}". Did you mean: ${suggestions.join(', ')}? To search by need: ravand_find(${JSON.stringify({ query: name })}).`,
      isError: true,
    }
  }
}

/** The answer to several names; one that is unknown does not fail the others. */
export function answerApi(
  k: RavandKnowledge = knowledge(),
  names: string[],
  includeTypes?: boolean,
): ApiAnswer {
  const api = createApi(k)
  const wanted = [...new Set(names)]
  if (wanted.length === 1) return api(wanted[0]!, includeTypes)
  const results = wanted.slice(0, MAX_NAMES).map((name) => ({
    name,
    ...api(name, includeTypes, true),
  }))
  return {
    text: fitSections(
      results.map(({ name, text }) => ({
        name,
        text: `## ${name}\n\n${text}`,
      })),
      wanted.slice(MAX_NAMES),
    ),
    ...(results.every((result) => result.isError) ? { isError: true } : {}),
  }
}
