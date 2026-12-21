import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as z from 'zod'

import { check, formatCheck, resolveSrc } from './core/check.js'
import { SCAFFOLD_KINDS, scaffold } from './core/scaffold.js'
import { INSTRUCTIONS } from './instructions.js'
import { knowledge } from './knowledge.js'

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

export function createServer(): McpServer {
  const server = new McpServer(
    { name: 'bonyad-ravand', version: version() },
    { instructions: INSTRUCTIONS },
  )
  const k = knowledge()

  server.registerTool(
    'ravand_list_recipes',
    {
      title: 'List Ravand recipes',
      description:
        'The Ravand recipes (setup, offset list, cursor list, row/bulk actions, form, tabs, access denied): real files from the demo panel. Start here before writing a page.',
      inputSchema: {},
      annotations: readOnly,
    },
    () =>
      text(
        [
          ...k.recipes.map(
            (recipe) =>
              `- ${recipe.slug}: ${recipe.title} — ${recipe.summary} (${recipe.files.length} files)`,
          ),
          '',
          'Rules:',
          ...k.rules.map((rule) => `- ${rule}`),
        ].join('\n'),
      ),
  )

  server.registerTool(
    'ravand_get_recipe',
    {
      title: 'Get a Ravand recipe',
      description:
        'Every file of a recipe (paths relative to the app root), with what to notice. Copy the shape; rename the feature.',
      inputSchema: {
        slug: z
          .string()
          .describe('A slug from ravand_list_recipes, e.g. "offset-list"'),
      },
      annotations: readOnly,
    },
    ({ slug }) => {
      const doc = k.docs[`recipes/${slug}.md`]
      if (!doc)
        return fail(
          `No recipe "${slug}". Recipes: ${k.recipes.map((r) => r.slug).join(', ')}`,
        )
      return text(
        `${doc}\n\n## Rules\n\n${k.rules.map((rule) => `- ${rule}`).join('\n')}`,
      )
    },
  )

  server.registerTool(
    'ravand_get_api',
    {
      title: 'Get Ravand API',
      description:
        'Signature, TSDoc and example of a @bonyad/ravand export (e.g. "useTableSearch", "FormDialog"), every export whose name contains the query, or a whole module ("app", "router", "table", "form", "layouts", "dialog").',
      inputSchema: {
        name: z.string().describe('Export name, part of one, or a module name'),
      },
      annotations: readOnly,
    },
    ({ name }) => {
      const query = name.trim().replace(/^@bonyad\/ravand\//, '')
      if (k.docs[`${query}.md`]) return text(k.docs[`${query}.md`])
      const all = k.modules.flatMap((module) => module.exports)
      const exact = all.filter(
        (entry) => entry.name.toLowerCase() === query.toLowerCase(),
      )
      const matches = exact.length
        ? exact
        : all.filter((entry) =>
            entry.name.toLowerCase().includes(query.toLowerCase()),
          )
      if (!matches.length)
        return fail(
          `No export matches "${name}". Modules: ${k.modules.map((m) => m.name).join(', ')}`,
        )
      return text(
        matches
          .slice(0, 12)
          .map((entry) =>
            [
              `### ${entry.name} — import { ${entry.typeOnly ? 'type ' : ''}${entry.name} } from '@bonyad/ravand/${entry.module}'`,
              entry.description,
              entry.signature && `\`\`\`ts\n${entry.signature}\n\`\`\``,
              ...entry.examples.map(
                (example) => `\`\`\`tsx\n${example}\n\`\`\``,
              ),
            ]
              .filter(Boolean)
              .join('\n\n'),
          )
          .join('\n\n'),
      )
    },
  )

  server.registerTool(
    'ravand_scaffold',
    {
      title: 'Scaffold a Ravand feature',
      description:
        "The files for a feature module and its routes (list, form, dialog, tabs), following the recipes. Returns the files for you to write under the app's src/ (it writes nothing) plus the follow-up steps. Same output as `ravand add`.",
      inputSchema: {
        feature: z.string().describe('PascalCase plural, e.g. "Customers"'),
        kinds: z
          .array(z.enum(SCAFFOLD_KINDS))
          .min(1)
          .describe('Any of list, form, dialog, tabs'),
        title: z
          .string()
          .optional()
          .describe('Persian title of the list/menu, e.g. «مشتری‌ها»'),
        itemTitle: z
          .string()
          .optional()
          .describe('Persian name of one item, e.g. «مشتری»'),
      },
      annotations: readOnly,
    },
    (input) => {
      try {
        const result = scaffold(input)
        return text(
          [
            ...result.files.map(
              (file) => `--- src/${file.path}\n\`\`\`tsx\n${file.code}\`\`\``,
            ),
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
      annotations: readOnly,
    },
    ({ appDir, files }) => {
      try {
        const result = check(resolveSrc(resolve(appDir)), files)
        return text(formatCheck(result) || 'No problems.')
      } catch (error) {
        return fail(String(error instanceof Error ? error.message : error))
      }
    },
  )

  return server
}
