import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as z from 'zod'

import { doctor, formatFindings } from './doctor.js'
import { INSTRUCTIONS } from './instructions.js'
import { knowledge } from './knowledge.js'
import { findComponents } from './search.js'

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
    { name: 'bonyad-ui', version: version() },
    { instructions: INSTRUCTIONS },
  )
  const k = knowledge()

  server.registerTool(
    'ui_list_components',
    {
      title: 'List @bonyad/ui components',
      description:
        'Every component: name, raw shadcn or Persian addition, and a one-line purpose, by category. Also lists the helper pages ("persian", "theme") and the rules.',
      inputSchema: {
        kind: z
          .enum(['shadcn', 'addition'])
          .optional()
          .describe('Only raw shadcn components or only Persian additions'),
      },
      annotations: readOnly,
    },
    ({ kind }) => {
      const components = k.components.filter(
        (component) => !kind || component.kind === kind,
      )
      const byCategory = Map.groupBy(
        components,
        (component) => component.category,
      )
      return text(
        [
          ...[...byCategory].flatMap(([category, list]) => [
            `## ${category}`,
            ...list.map(
              (c) => `- ${c.name} (${c.kind}): ${c.description.split('\n')[0]}`,
            ),
            '',
          ]),
          '## Helpers',
          '- persian: digits, money, Jalali dates (@bonyad/ui/lib/persian)',
          '- theme: tokens and re-branding',
          '',
          '## Rules',
          ...k.rules.map((rule) => `- ${rule}`),
        ].join('\n'),
      )
    },
  )

  server.registerTool(
    'ui_get_component',
    {
      title: 'Get a @bonyad/ui component',
      description:
        'Import path, exports, variants, parts (data-slot), props for additions, the shadcn docs link and an example. Also "persian" (format helpers) and "theme" (tokens).',
      inputSchema: {
        name: z
          .string()
          .describe(
            'Component name, e.g. "button", "date-picker", "DatePicker", "persian"',
          ),
      },
      annotations: readOnly,
    },
    ({ name }) => {
      const wanted = name
        .trim()
        .replace(/^@bonyad\/ui\//, '')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .toLowerCase()
      const doc =
        k.docs[`${wanted}.md`] ??
        k.docs[
          `${k.components.find((c) => c.exports.some((e) => e.toLowerCase() === name.trim().toLowerCase()))?.name}.md`
        ]
      if (doc) return text(doc)
      const suggestions = findComponents(k.components, name, 3).map(
        (m) => m.component.name,
      )
      return fail(
        `No component "${name}".${suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''} Use ui_list_components.`,
      )
    },
  )

  server.registerTool(
    'ui_find_component',
    {
      title: 'Find a @bonyad/ui component',
      description:
        'The best components for a described need (English or Persian), with why each matched. Call once per element of the screen.',
      inputSchema: {
        need: z
          .string()
          .describe(
            'What the UI element must do, e.g. "pick a delivery date", "searchable dropdown", "مبلغ"',
          ),
        limit: z.number().int().min(1).max(10).optional(),
      },
      annotations: readOnly,
    },
    ({ need, limit }) => {
      const matches = findComponents(k.components, need, limit ?? 5)
      if (!matches.length)
        return text(
          `Nothing matched "${need}". Try other words, or ui_list_components.`,
        )
      return text(
        matches
          .map(
            ({ component, reasons }, index) =>
              `${index + 1}. ${component.name} — import from '${component.importPath}' (${component.kind})\n   ${component.description.split('\n')[0]}\n   matched: ${reasons.join('; ')}`,
          )
          .join('\n'),
      )
    },
  )

  server.registerTool(
    'ui_doctor',
    {
      title: "Check an app's @bonyad/ui setup",
      description:
        'Checks an app folder: dependency, the one stylesheet import (and no extra tailwindcss import), <html dir="rtl"|"ltr">, matching DirectionProvider/RavandProvider, bare or deep @bonyad/ui imports, lucide icons, cva/clsx, physical direction classes, raw colours, copied shadcn components.',
      inputSchema: {
        appDir: z
          .string()
          .describe('Absolute path of the app (the folder with package.json)'),
      },
      annotations: readOnly,
    },
    ({ appDir }) => {
      try {
        return text(formatFindings(doctor(resolve(appDir))))
      } catch (error) {
        return fail(String(error instanceof Error ? error.message : error))
      }
    },
  )

  return server
}
