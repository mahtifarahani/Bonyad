import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as z from 'zod'

import { answerApi, fitSections } from './api.js'
import { toolInput } from './arguments.js'
import { notAnApp } from './core/app-folder.js'
import { check, formatCheck, resolveSrc } from './core/check.js'
import { panelNotesLeft, scaffoldInApp } from './core/in-panel.js'
import { ravandCommand } from './core/package-manager.js'
import { SCAFFOLD_KINDS, scaffold } from './core/scaffold.js'
import { INSTRUCTIONS } from './instructions.js'
import { knowledge } from './knowledge.js'
import {
  NEXT_TOOLS,
  SEARCH_KINDS,
  searchRavand,
  type SearchMatch,
} from './search.js'

/** A part of a scaffold is worse than a long answer: agents invent the files they don't see. */
const SCAFFOLD_BYTES = 32_000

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
      : path.endsWith('.json')
        ? 'json'
        : path.endsWith('.yaml') || path.endsWith('.yml')
          ? 'yaml'
          : path.endsWith('.html')
            ? 'html'
            : path.endsWith('.md')
              ? 'md'
              : path.endsWith('.gitignore')
                ? ''
                : 'ts'
  return `${fence}${lang}\n${code.trimEnd()}\n${fence}`
}

export function createServer(k = knowledge()): McpServer {
  const server = new McpServer(
    { name: 'bonyad-ravand', version: serverVersion },
    { instructions: INSTRUCTIONS },
  )
  const [start, ...pages] = k.pageIdeas
  const recipeSlugs = k.recipes.map((recipe) => recipe.slug)

  server.registerTool(
    'ravand_find',
    {
      title: 'Find Ravand recipes and APIs',
      description:
        'Finds the recipe, export, form field or page idea for one need, best first (English, Persian or Finglish), with the next call to make. Says when Ravand has no ready part, and how to do it.',
      inputSchema: toolInput('ravand_find', {
        query: z.string().trim().min(1).max(256),
        limit: z.number().int().min(1).max(50).default(8),
      }),
      outputSchema: {
        matches: z.array(
          z.object({
            kind: z.enum(SEARCH_KINDS),
            id: z.string(),
            title: z.string(),
            module: z.string().optional(),
            summary: z.string(),
            note: z.string().optional(),
            nextTool: z.enum(NEXT_TOOLS),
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
      const [first] = matches
      const line = (match: SearchMatch) =>
        `- **${match.title}** (${match.kind}): ${match.summary}\n  Next: ${match.nextTool}(${JSON.stringify(match.nextArgs)})`
      const body = !first
        ? `Nothing in Ravand matches "${query}". Next: ${uiCall} on the bonyad-ui server if it is a component on the page, other words here if it is about lists, forms, menus or access, or ravand_list_recipes({}).`
        : first.kind === 'missing'
          ? [
              `**${first.title}.** ${first.summary}`,
              '',
              'To build it from:',
              ...matches.slice(1).map(line),
            ].join('\n')
          : [
              ...(first.weak
                ? [
                    `Not sure about "${query}": only part of it fits. The closest candidates (a component on the page? ${uiCall} on the bonyad-ui server):`,
                  ]
                : first.note
                  ? [first.note]
                  : []),
              ...matches.map(line),
            ].join('\n')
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
      inputSchema: toolInput('ravand_list_recipes', {
        includeRules: z.boolean().default(false),
      }),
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
      inputSchema: toolInput('ravand_get_recipe', {
        slug: z
          .string()
          .trim()
          .min(1)
          .optional()
          .describe(
            `Recipe slug from ravand_find or ravand_list_recipes (${recipeSlugs.join(', ')})`,
          ),
        id: z.string().trim().min(1).optional().describe('Alias for slug'),
        files: z
          .array(z.string().min(1))
          .min(1)
          .optional()
          .describe(
            'Only these files: names or path fragments. Without it, the files that fit in 12 kB, then the call for the rest',
          ),
      }),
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
      const head = [
        `# Recipe: ${recipe.title}`,
        // Asked for by file, the notes were read before.
        ...(files
          ? []
          : [
              recipe.summary,
              recipe.points.map((point) => `- ${point}`).join('\n'),
              ...dependencies,
            ]),
      ]
        .filter(Boolean)
        .join('\n\n')
      return text(
        fitSections(
          selected.map(({ path, code }, i) => ({
            name: path,
            text: `${i === 0 ? `${head}\n\n` : ''}## ${path}\n\n${codeFence(path, code)}`,
          })),
          [],
          (left) =>
            `Call ravand_get_recipe(${JSON.stringify({ slug: requested, files: left })}).`,
        ),
      )
    },
  )

  server.registerTool(
    'ravand_get_page_ideas',
    {
      title: 'Get page layout ideas',
      description:
        'Layout ideas from real admin panels, for dashboards, reports, lists, details, work queues, boards, settings and phones. Without page: the questions to answer first, and the kinds of page. Ideas to choose from, not templates.',
      inputSchema: toolInput('ravand_get_page_ideas', {
        page: z
          .string()
          .trim()
          .min(1)
          .optional()
          .describe(`Kind of page: ${pages.map((p) => p.slug).join(', ')}`),
      }),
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
        'Signature, props and examples of up to 10 names in one call (12 kB, about 6 exports): an export ("ConfirmButton", "useTableSearch"), a cell ("cell.MoneyCell"), a form field ("field.Select"), "fields" (all of them), "staticData", or a module ("table") for its exports with their prop names. What does not fit is named at the end, with the call that gets it.',
      inputSchema: toolInput('ravand_get_api', {
        name: z
          .string()
          .trim()
          .min(1)
          .max(256)
          .optional()
          .describe('One name, e.g. "ConfirmButton", "field.Select", "table"'),
        names: z
          .array(z.string().trim().min(1).max(256))
          .min(1)
          .optional()
          .describe(
            'Up to 10 names; more are not answered. An answer holds 12 kB, about 6 exports, and ends with the call for the rest',
          ),
        includeTypes: z
          .boolean()
          .optional()
          .describe(
            'With a module name: every export in full, not the index of prop names. Seldom needed',
          ),
      }).refine(
        ({ name, names }) => Boolean(name || names),
        'Pass name or names',
      ),
      annotations: readOnly,
    },
    ({ name, names, includeTypes }) => {
      const answer = answerApi(
        k,
        [...(name ? [name] : []), ...(names ?? [])],
        includeTypes,
      )
      return answer.isError ? fail(answer.text) : text(answer.text)
    },
  )

  server.registerTool(
    'ravand_scaffold',
    {
      title: 'Scaffold a Ravand panel or feature',
      description:
        'Returns the exact CLI command (`ravand add …`) to scaffold a starter panel (`kinds: ["panel"]`) or a feature module and its routes (list, form, dialog, tabs), the list of files it writes, and the next steps. It writes nothing. Pass `files` (names or path fragments) only when you have no shell and need the file contents.',
      inputSchema: toolInput('ravand_scaffold', {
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
          .describe(
            "Title of the list/menu, e.g. «مشتری‌ها»; for panel: the panel's name, shown in the sidebar",
          ),
        itemTitle: z
          .string()
          .optional()
          .describe('Name of one item, e.g. «مشتری»'),
        layout: z
          .string()
          .optional()
          .describe(
            "The protected layout's route group. Default: the panel's in appDir, else (app)",
          ),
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
            'BCP 47 locale tag (e.g. "fa-IR", "en-US", "de-DE", "ar-EG"; "fa" and "en" also work). For panel: sets <RavandProvider locale>, <html lang dir> and zod\'s own messages in that language (English when zod has none); fa* gets Persian labels, others English ones to translate, plus strings.ts with every built-in text. For features: pass the panel\'s locale (or appDir); fa* writes Persian labels, others English. When omitted: "en", or "fa" when title/itemTitle has Persian letters.',
          ),
        routing: z
          .enum(['file', 'code'])
          .optional()
          .describe(
            "file: routes in src/routes/ (TanStack's router plugin); code: createRoute. Default: what the panel in appDir uses, else file. Without appDir, pass code for a feature of a code-routed panel",
          ),
        appDir: z
          .string()
          .optional()
          .describe(
            "Absolute path of the app. Always pass it for a feature: the locale, routing and layout then come from its panel, and the answer has the exact edits of the panel's own files (permissions, code-based routes) and a mock handler",
          ),
        dir: z.string().optional().describe('Alias for appDir'),
        files: z
          .array(z.string().min(1))
          .min(1)
          .optional()
          .describe(
            'For hosts without a shell: request file contents (or panel edits) by name or path fragment. Omit to get only the CLI command, file list and next steps',
          ),
      }),
      annotations: readOnly,
    },
    ({ files, dir, ...args }) => {
      const { appDir: rawAppDir, ...input } = args
      const appDir = rawAppDir ?? dir
      try {
        const isPanel = input.kinds.includes('panel')
        // A new panel's app may have no src/ yet.
        const srcDir = !appDir
          ? undefined
          : isPanel
            ? resolve(appDir).replace(/(?:[\\/]src)?$/, '/src')
            : resolveSrc(resolve(appDir))
        const problem =
          srcDir &&
          notAnApp(basename(srcDir) === 'src' ? dirname(srcDir) : srcDir)
        if (problem) return fail(`${problem} Here: pass that folder as appDir.`)
        const result = srcDir
          ? scaffoldInApp(input, srcDir)
          : { ...scaffold(input), edits: [] }
        const shownPath = (path: string) =>
          path.startsWith('../') ? path.slice(3) : `src/${path}`
        const notes =
          srcDir && isPanel
            ? panelNotesLeft(
                result,
                srcDir,
                result.files
                  .filter(
                    (file) =>
                      file.keepExisting && existsSync(join(srcDir, file.path)),
                  )
                  .map((file) => file.path),
                input.routing,
              )
            : result.notes
        const written = result.files.map((file) => {
          const shown = shownPath(file.path)
          return {
            name: shown,
            text: `--- ${shown}\n${codeFence(shown, file.code)}`,
          }
        })
        const editSections = result.edits.map((edit) => {
          const shown = shownPath(edit.path)
          return {
            name: shown,
            text: [
              `Edit ${shown} (${edit.summary}):`,
              ...edit.changes.map(
                ({ from, to }) =>
                  `Replace\n${codeFence(shown, from)}\nwith\n${codeFence(shown, to)}`,
              ),
            ].join('\n\n'),
          }
        })
        // Hosts without a shell request file contents (or panel edits) by name.
        if (files) {
          const allSections = [...written, ...editSections]
          const wanted = allSections.filter(({ name }) =>
            files.some((part) => name.includes(part.replaceAll('\\', '/'))),
          )
          if (!wanted.length)
            return fail(
              `No matching files. This scaffold has: ${allSections.map(({ name }) => name).join(', ')}`,
            )
          let more = ''
          const rest = (left: string[]) =>
            (more = `Call ravand_scaffold(${JSON.stringify({ ...args, files: left })}).`)
          const answer = fitSections(wanted, [], rest, SCAFFOLD_BYTES)
          return text(
            more
              ? `> Only some of the files are here. For the others: ${more}\n\n${answer}`
              : answer,
          )
        }
        // Default: return only the CLI command, the file list, edits summary and next steps.
        const inSrc = srcDir && basename(srcDir) !== 'src'
        const absDir = srcDir ? (inSrc ? srcDir : dirname(srcDir)) : undefined
        const command = ravandCommand(
          [
            'add',
            ...(isPanel ? ['panel'] : input.kinds),
            ...(isPanel
              ? input.title
                ? [input.title]
                : []
              : [input.feature!]),
            ...(
              [
                ['--title', isPanel ? undefined : input.title],
                ['--item-title', input.itemTitle],
                ['--locale', input.locale],
                ['--routing', input.routing],
                ['--layout', input.layout],
                [
                  '--client',
                  input.client === '@/modules/API/client'
                    ? undefined
                    : input.client,
                ],
                [
                  '--api-prefix',
                  input.apiPrefix === '/api' ? undefined : input.apiPrefix,
                ],
                ['--dir', inSrc ? '.' : undefined],
              ] as const
            ).flatMap(([flag, value]) =>
              value === undefined ? [] : [flag, value],
            ),
          ],
          absDir,
        )
        const there = srcDir
          ? result.files.filter(
              (file) =>
                !file.keepExisting && existsSync(join(srcDir, file.path)),
            )
          : []
        const lines = [
          ...(srcDir
            ? []
            : [
                "Run it in the app's own folder (cd there first: it writes where the shell stands), and pass appDir next time: the command then has the absolute folder in it.",
              ]),
          `Run this: it writes every file below${isPanel ? '' : " and makes the edits of the panel's own files"}, so don't write them yourself.`,
          `\`\`\`sh\n${command}\n\`\`\``,
          ...(there.length
            ? [
                `It stops while ${there.length > 3 ? `${there.length} of these files` : there.map(({ path }) => shownPath(path)).join(', ')} exist${there.length === 1 ? 's' : ''}: add --force to overwrite.`,
              ]
            : []),
          `Files (${written.length}):\n${written.map(({ name }) => `- ${name}`).join('\n')}`,
          ...(result.edits.length
            ? [
                `Edits (${result.edits.length}):\n${result.edits.map((edit) => `- ${shownPath(edit.path)}: ${edit.summary}`).join('\n')}`,
              ]
            : []),
          `Next:\n${notes.map((note) => `- ${note}`).join('\n')}`,
          `No shell? Request contents by file name: ravand_scaffold(${JSON.stringify({ ...args, files: [written[0].name] })})`,
        ]
        return text(lines.join('\n\n'))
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
      inputSchema: toolInput('ravand_check', {
        appDir: z
          .string()
          .optional()
          .describe('Absolute path of the app (the folder with src/)'),
        dir: z.string().optional().describe('Alias for appDir'),
        files: z
          .array(z.string())
          .optional()
          .describe('Only these paths, relative to src/ (files or folders)'),
      }),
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
        suggestions: z.array(
          z
            .object({
              rule: z.string(),
              file: z.string(),
              line: z.number(),
              message: z.string(),
              fix: z.string().optional(),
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
    ({ appDir, dir, files }) => {
      const target = appDir ?? dir
      if (!target)
        return fail(
          'Pass appDir (or dir): absolute path of the app (the folder with src/).',
        )
      try {
        const result = check(resolveSrc(resolve(target)), files)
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
