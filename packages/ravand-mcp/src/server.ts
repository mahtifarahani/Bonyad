import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as z from 'zod'

import { check, formatCheck, resolveSrc } from './core/check.js'
import { SCAFFOLD_KINDS, scaffold } from './core/scaffold.js'
import { INSTRUCTIONS } from './instructions.js'
import {
  fieldBindings,
  knowledge,
  STATIC_DATA_SUMMARY,
  type RavandExport,
} from './knowledge.js'
import { editDistance, searchRavand, SEARCH_KINDS } from './search.js'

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

function version(): string {
  try {
    return (
      JSON.parse(
        readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
      ) as { version: string }
    ).version
  } catch {
    return '0.0.0'
  }
}

const serverVersion = version()

function codeFence(path: string, code: string) {
  const fence = '```'
  const lang = path.endsWith('.tsx')
    ? 'tsx'
    : path.endsWith('.css')
      ? 'css'
      : 'ts'
  return `${fence}${lang}\n${code.trimEnd()}\n${fence}`
}

function recipeLinks(entry: RavandExport) {
  if (!entry.usedInRecipes?.length) return ''
  return `Recipes: ${entry.usedInRecipes.map((slug) => `ravand_get_recipe ${JSON.stringify({ slug })}`).join(', ')}`
}

function formatExport(entry: RavandExport) {
  const docs = [
    `### ${entry.name} — import { ${entry.typeOnly ? 'type ' : ''}${entry.name} } from '@bonyad/ravand/${entry.module}'`,
    entry.description,
    entry.signature && codeFence('signature.ts', entry.signature),
    ...entry.examples.map((example) => codeFence('example.tsx', example)),
    recipeLinks(entry),
  ]
  return docs.filter(Boolean).join('\n\n')
}

const COMPANION_APIS: Record<string, string> = {
  queryoptions:
    "### queryOptions — import { queryOptions } from '@tanstack/react-query'\n\nTanStack Query's query options helper (used in `modules/<Feature>/api.ts`, passed to `useQuery` / `useSuspenseQuery` / `ensureQueryData`). Not exported by `@bonyad/ravand`.",
  mutationoptions:
    "### mutationOptions — import { mutationOptions } from '@tanstack/react-query'\n\nTanStack Query's mutation options helper (used in `modules/<Feature>/api.ts`). Ravand augments its `meta` via `RavandMutationMeta` (`{ successMessage, errorMessage, invalidates }`, handled by `createQueryClient`).",
  usehotkey:
    "### useHotkey — import { useHotkey } from '@tanstack/react-hotkeys'\n\nTanStack Hotkeys' hook (mounted by `RavandProvider`). Pass `{ meta: { name } }` so shortcuts appear in `?` and `CommandPalette`; reuse `ravandHotkeys` from `@bonyad/ravand/app`.",
  createfileroute:
    "### createFileRoute — import { createFileRoute } from '@tanstack/react-router'\n\nTanStack Router's file-route factory. Ravand augments its `staticData` option (call `ravand_get_api({ name: 'staticData' })`). Run `vite build` (or dev server) before `tsc --noEmit` to update `src/routeTree.gen.ts`.",
  getrouteapi:
    "### getRouteApi — import { getRouteApi } from '@tanstack/react-router'\n\nReads a route's typed `useSearch()`, `useParams()`, and `useNavigate()` inside `modules/<Feature>/Page.tsx` without importing the route file. Pass the route ID (e.g. `'/(app)/orders/'`).",
  uselocale:
    '### useLocale — import { useLocale } from \'@bonyad/ui/locale\'\n\nReturns `{ locale, currency, formatNumber, formatMoney, formatDate, formatRelative, formatDigits }` from the nearest `RavandProvider` / `LocaleProvider`. For non-Persian panels, set `currency` (e.g. `currency="USD"`) on `<RavandProvider>` so `formatMoney` formats currency symbols and decimals.',
}

export function createServer(k = knowledge()): McpServer {
  const server = new McpServer(
    { name: 'bonyad-ravand', version: serverVersion },
    { instructions: INSTRUCTIONS },
  )
  const all = k.modules.flatMap((module) => module.exports)
  const fields = fieldBindings(k)
  const [start, ...pages] = k.pageIdeas
  const recipeSlugs = k.recipes.map((recipe) => recipe.slug)

  function api(
    name: string,
    includeTypes: boolean | undefined,
    compactFallback = false,
  ) {
    // Agents ask for bound components the way code uses them: cell.DateCell, table.DataTable.
    const requested = name
      .trim()
      .replace(/^@bonyad\/ravand\//i, '')
      .replace(/^(?:cell|header|table|form)\.(?=[A-Z])/, '')
    const query = requested.toLowerCase()
    const module = k.modules.find((entry) => entry.name === requested)
    if (module) {
      const exports = includeTypes
        ? module.exports
        : module.exports.filter((entry) => !entry.typeOnly)
      return text(
        [
          `# ${module.importPath}`,
          module.summary,
          ...(includeTypes
            ? exports.map(formatExport)
            : exports.map(
                (entry) =>
                  `- \`${entry.name}\`${entry.usedInRecipes?.length ? ` — ${recipeLinks(entry)}` : ''}`,
              )),
          includeTypes
            ? ''
            : 'Pass includeTypes: true for the full module, or pass individual names for signatures, types and examples.',
        ]
          .filter(Boolean)
          .join('\n\n'),
      )
    }

    if (COMPANION_APIS[query]) {
      return text(COMPANION_APIS[query])
    }

    if (query === 'staticdata' || query === 'staticdatarouteoption') {
      return text(
        k.docs['staticData.md'] ??
          [
            '## Route staticData',
            k.staticData?.description || STATIC_DATA_SUMMARY,
            k.staticData && codeFence('staticData.ts', k.staticData.signature),
            k.staticData?.file && `Source: ${k.staticData.file}`,
          ]
            .filter(Boolean)
            .join('\n\n'),
      )
    }

    const fieldIndex =
      query === 'field' || query === 'fields' || query === 'field.*'
    const matchingFields = fieldIndex
      ? fields
      : fields.filter((field) => `field.${field.name.toLowerCase()}` === query)
    if (fieldIndex || matchingFields.length) {
      if (fieldIndex && k.docs['fields.md']) return text(k.docs['fields.md'])
      return text(
        [
          '## Form fields',
          'Use these bindings inside form.AppField, for example `{(field) => <field.Input label="Name" />}`.',
          '| Binding | UI component | Value | Extra props | Description |',
          '| --- | --- | --- | --- | --- |',
          ...matchingFields.map((field) => {
            const cells = [
              `\`field.${field.name}\``,
              field.uiImport ? `\`${field.uiImport}\`` : field.uiComponent,
              field.valueType,
              field.extraProps?.join(', '),
              field.description,
            ]
            return `| ${cells.map((cell) => cell?.replaceAll('|', '\\|').replace(/\s+/g, ' ') || '—').join(' | ')} |`
          }),
          ...(!fieldIndex
            ? all
                .filter(
                  (entry) =>
                    entry.module === 'form' &&
                    entry.name.toLowerCase() ===
                      `${matchingFields[0].name.toLowerCase()}props`,
                )
                .map(formatExport)
            : []),
        ].join('\n'),
      )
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
    const nameMatches = matches.filter(({ score }) => score >= 2)
    const ranked = exact.length
      ? exact
      : compactFallback && nameMatches.length
        ? nameMatches
        : matches
    const limit = compactFallback && !exact.length ? 4 : 12
    if (ranked.length)
      return text(
        [
          ranked.length > limit
            ? `Showing ${limit} of ${ranked.length} matches`
            : '',
          ...ranked.slice(0, limit).map(({ entry }) => formatExport(entry)),
        ]
          .filter(Boolean)
          .join('\n\n'),
      )

    const suggestions = [
      ...all.map((entry) => entry.name),
      ...k.modules.map((entry) => entry.name),
      ...fields.map((field) => `field.${field.name}`),
      'fields',
      'staticData',
    ]
      .map((id) => ({ id, distance: editDistance(query, id.toLowerCase()) }))
      .sort((a, b) => a.distance - b.distance)
    return fail(
      `No export matches "${name}". Did you mean: ${suggestions
        .slice(0, 3)
        .map(({ id }) => id)
        .join(', ')}?`,
    )
  }

  server.registerTool(
    'ravand_find',
    {
      title: 'Find Ravand recipes and APIs',
      description:
        'Search recipes, exports, form bindings, route metadata and page ideas by concept in English or Persian.',
      inputSchema: {
        query: z.string().trim().min(1).max(256),
        limit: z.number().int().min(1).max(50).default(8),
      },
      outputSchema: {
        matches: z.array(
          z.object({
            kind: z.enum(SEARCH_KINDS),
            id: z.string(),
            title: z.string(),
            module: z.string().optional(),
            summary: z.string(),
            nextTool: z.enum([
              'ravand_get_recipe',
              'ravand_get_api',
              'ravand_get_page_ideas',
            ]),
            nextArgs: z.record(z.string(), z.string()),
            reasons: z.array(z.string()),
            weak: z.boolean().optional(),
          }),
        ),
      },
      annotations: readOnly,
    },
    ({ query, limit }) => {
      const matches = searchRavand(k, query, limit)
      const uiCall = `ui_find_component(${JSON.stringify({ needs: [query.trim()] })})`
      const isWeak = matches.length > 0 && matches.every((match) => match.weak)
      const body = matches.length
        ? [
            ...matches.map(
              (match) =>
                `- **${match.title}** (${match.kind}): ${match.summary}\n  ${match.reasons.join('; ')}. Next: ${match.nextTool}(${JSON.stringify(match.nextArgs)})`,
            ),
            ...(isWeak
              ? [
                  '',
                  `Weak match — if this is a UI component, call ${uiCall} on the bonyad-ui server.`,
                ]
              : []),
          ].join('\n')
        : `No Ravand match for "${query}". If this is a UI component, call ${uiCall} on the bonyad-ui server, or browse recipes with ravand_list_recipes({}).`
      return {
        ...text(body),
        structuredContent: { matches },
      }
    },
  )

  server.registerTool(
    'ravand_list_recipes',
    {
      title: 'List Ravand recipes',
      description:
        'Browse working recipes from the demo panel before writing pages.',
      inputSchema: { includeRules: z.boolean().default(false) },
      outputSchema: {
        recipes: z.array(
          z.object({
            slug: z.string(),
            title: z.string(),
            summary: z.string(),
            fileCount: z.number(),
            files: z.array(z.string()),
          }),
        ),
        rules: z.array(z.string()).optional(),
      },
      annotations: readOnly,
    },
    ({ includeRules }) => {
      const recipes = k.recipes.map(({ slug, title, summary, files }) => ({
        slug,
        title,
        summary,
        fileCount: files.length,
        files: files.map((file) => file.path),
      }))
      const shortPath = (path: string) =>
        path.replace(/^src\/(?:modules\/)?/, '')
      return {
        ...text(
          [
            ...recipes.map(
              (recipe) =>
                `- ${recipe.slug}: ${recipe.title} — ${recipe.summary} (${recipe.fileCount} files: ${recipe.files.map(shortPath).join(', ')})`,
            ),
            ...(includeRules
              ? ['', 'Rules:', ...k.rules.map((rule) => `- ${rule}`)]
              : []),
          ].join('\n'),
        ),
        structuredContent: {
          recipes,
          ...(includeRules ? { rules: k.rules } : {}),
        },
      }
    },
  )

  server.registerTool(
    'ravand_get_recipe',
    {
      title: 'Get a Ravand recipe',
      description:
        'Read working demo files and notes. Pass `files` (file names or path fragments from ravand_list_recipes, e.g. ["schemas.ts", "Page.tsx"]) to fetch only what you need instead of the full recipe.',
      inputSchema: {
        slug: z
          .string()
          .trim()
          .min(1)
          .optional()
          .describe(
            `Recipe slug from ravand_find or ravand_list_recipes (${recipeSlugs.join(', ')})`,
          ),
        id: z.string().trim().min(1).optional().describe('Alias for slug'),
        files: z.array(z.string().min(1)).min(1).optional(),
      },
      annotations: readOnly,
    },
    ({ slug, id, files }) => {
      const requested = slug ?? id
      if (!requested)
        return fail(
          `Pass slug (or id). Available recipes: ${recipeSlugs.join(', ')}.`,
        )
      const recipe = k.recipes.find((entry) => entry.slug === requested)
      if (!recipe)
        return fail(
          `Unknown recipe "${requested}". Available recipes: ${recipeSlugs.join(', ')}.`,
        )
      const selected = files
        ? recipe.files.filter((file) =>
            files.some((pattern) =>
              file.path.includes(pattern.replaceAll('\\', '/')),
            ),
          )
        : recipe.files
      if (files && !selected.length)
        return fail(
          `No matching files. Available paths: ${recipe.files.map((file) => file.path).join(', ')}`,
        )
      const dependencies = recipe.dependencies?.length
        ? [
            '## Other files used',
            recipe.dependencies
              .map((dep) =>
                dep.generated
                  ? `- \`${dep.importPath}\` is generated by \`@tanstack/router-plugin/vite\` (created on dev/build)`
                  : dep.note
                    ? `- \`${dep.importPath}\`: ${dep.note}`
                    : `- \`${dep.importPath}\` is in the \`${dep.recipe}\` recipe`,
              )
              .join('\n'),
          ]
        : []
      return text(
        [
          `# Recipe: ${recipe.title}`,
          recipe.summary,
          recipe.points.map((point) => `- ${point}`).join('\n'),
          ...dependencies,
          ...selected.map(
            ({ path, code }) => `## ${path}\n\n${codeFence(path, code)}`,
          ),
        ]
          .filter(Boolean)
          .join('\n\n'),
      )
    },
  )

  server.registerTool(
    'ravand_get_page_ideas',
    {
      title: 'Get page layout ideas',
      description:
        'Layout ideas from real admin panels, for dashboards, reports, lists, details, work queues, boards, settings and phones. Without page: the questions to answer first, and the kinds of page. Ideas to choose from, not templates.',
      inputSchema: {
        page: z
          .string()
          .trim()
          .min(1)
          .optional()
          .describe(`Kind of page: ${pages.map((p) => p.slug).join(', ')}`),
      },
      annotations: readOnly,
    },
    ({ page }) => {
      if (!page)
        return text(
          [
            `# ${start.title}`,
            start.body,
            '## Kinds of page',
            pages
              .map((p) => `- \`${p.slug}\`: ${p.title}. ${p.summary}`)
              .join('\n'),
            `Next: ravand_get_page_ideas(${JSON.stringify({ page: pages[0].slug })})`,
          ].join('\n\n'),
        )
      const idea = k.pageIdeas.find((p) => p.slug === page.toLowerCase())
      if (!idea)
        return fail(
          `Unknown page "${page}". Kinds of page: ${pages.map((p) => p.slug).join(', ')}.`,
        )
      return text(
        [
          `# ${idea.title}`,
          "Ideas, not templates: choose or combine by who uses this page and what its data looks like, and vary the layout between pages. The user's own design comes first.",
          idea.body,
        ].join('\n\n'),
      )
    },
  )

  server.registerTool(
    'ravand_get_api',
    {
      title: 'Get Ravand API',
      description:
        'Get export signatures and examples, a compact module index, form bindings, or route staticData. Answers up to ten names per call and lists any extras for a follow-up call.',
      inputSchema: z
        .object({
          name: z.string().trim().min(1).max(256).optional(),
          names: z.array(z.string().trim().min(1).max(256)).min(1).optional(),
          includeTypes: z.boolean().optional(),
        })
        .refine(
          ({ name, names }) => Boolean(name || names),
          'Pass name or names',
        ),
      annotations: readOnly,
    },
    ({ name, names, includeTypes }) => {
      const MAX_BATCH = 10
      const queries = [...new Set([...(name ? [name] : []), ...(names ?? [])])]
      const batch = queries.slice(0, MAX_BATCH)
      const omitted = queries.slice(MAX_BATCH)
      if (batch.length === 1 && !omitted.length)
        return api(batch[0], includeTypes)
      const results = batch.map((query) => ({
        query,
        result: api(query, includeTypes, batch.length > 1),
      }))
      const sections = results.map(
        ({ query, result }) => `## ${query}\n\n${result.content[0].text}`,
      )
      if (omitted.length) {
        sections.push(
          `Omitted (${omitted.length} past the ${MAX_BATCH}-name limit): ${omitted.join(', ')}. Call ravand_get_api(${JSON.stringify({ names: omitted })}) for the rest.`,
        )
      }
      const value = sections.join('\n\n')
      return results.every(({ result }) => 'isError' in result)
        ? fail(value)
        : text(value)
    },
  )

  server.registerTool(
    'ravand_scaffold',
    {
      title: 'Scaffold a Ravand panel or feature',
      description:
        'The files for a starter panel (`kinds: ["panel"]`) or a feature module and its routes (list, form, dialog, tabs), following the recipes. Returns the files to write (it writes nothing) plus follow-up steps. Same output as `ravand add`.',
      inputSchema: {
        feature: z
          .string()
          .optional()
          .describe(
            'PascalCase plural, e.g. "Customers". Omit for kinds: ["panel"].',
          ),
        kinds: z
          .array(z.enum(SCAFFOLD_KINDS))
          .min(1)
          .describe('Either ["panel"] or any of list, form, dialog, tabs'),
        title: z
          .string()
          .optional()
          .describe('Title of the list/menu, e.g. «مشتری‌ها»'),
        itemTitle: z
          .string()
          .optional()
          .describe('Name of one item, e.g. «مشتری»'),
        layout: z.string().default('(app)'),
        client: z.string().default('@/modules/API/client'),
        apiPrefix: z
          .string()
          .default('/api')
          .describe(
            'Prefix of the paths api.ts requests: "" when the client base URL already ends in /api, or e.g. "/v1"',
          ),
        locale: z
          .string()
          .optional()
          .describe(
            'BCP 47 locale tag (e.g. "fa-IR", "en-US", "de-DE", "ar-EG"; "fa" and "en" also work). For panel: sets <RavandProvider locale>, <html lang dir> and zod locale (Persian copy for fa*, English for others). For features: fa* writes Persian labels, others English (when omitted: "en", or "fa" when title/itemTitle has Persian letters).',
          ),
        routing: z.enum(['file', 'code']).default('file'),
      },
      annotations: readOnly,
    },
    (input) => {
      try {
        const result = scaffold(input)
        return text(
          [
            `> ${result.notes[0]}`,
            ...result.files.map((file) => {
              const shown = file.path.startsWith('../')
                ? file.path.slice(3)
                : `src/${file.path}`
              return `--- ${shown}\n${codeFence(shown, file.code)}`
            }),
            'Next:',
            ...result.notes.map((note) => `- ${note}`),
          ].join('\n\n'),
        )
      } catch (error) {
        return fail(String(error instanceof Error ? error.message : error))
      }
    },
  )

  server.registerTool(
    'ravand_check',
    {
      title: 'Check a Ravand app',
      description:
        'Runs the Ravand structure rules (route files, package subpaths, module imports, page names, component folders, HTTP client only in api.ts, Tabler icons) on an app. Same as `ravand check`.',
      inputSchema: {
        appDir: z
          .string()
          .describe('Absolute path of the app (the folder with src/)'),
        files: z
          .array(z.string())
          .optional()
          .describe('Only these paths, relative to src/ (files or folders)'),
      },
      outputSchema: {
        root: z.string(),
        files: z.number(),
        problems: z.array(
          z
            .object({
              rule: z.string(),
              file: z.string(),
              line: z.number(),
              message: z.string(),
              fix: z.string().optional(),
              recipe: z.string().optional(),
            })
            .passthrough(),
        ),
        escapes: z.array(
          z
            .object({ file: z.string(), line: z.number(), reason: z.string() })
            .passthrough(),
        ),
      },
      annotations: readOnly,
    },
    ({ appDir, files }) => {
      try {
        const result = check(resolveSrc(resolve(appDir)), files)
        return {
          ...text(formatCheck(result) || 'No problems.'),
          structuredContent: { ...result },
        }
      } catch (error) {
        return fail(String(error instanceof Error ? error.message : error))
      }
    },
  )

  return server
}
