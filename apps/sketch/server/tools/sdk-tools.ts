import type { AttachmentInfo } from '../../shared/protocol-inputs.ts'
import type { PreviewReport } from '../../shared/protocol.ts'
import type { PreviewView } from '../preview/report.ts'
import type { QuestionBroker } from './ask-user.ts'
import type { AgentPlan } from './policy.ts'
import type { PreviewFeedbackDeps } from './preview-feedback.ts'
import type { McpSdkServerConfigWithInstance } from '@anthropic-ai/claude-agent-sdk'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

import { readFile } from 'node:fs/promises'
import { dirname } from 'node:path'

import { createSdkMcpServer, tool } from '@anthropic-ai/claude-agent-sdk'
import { z } from 'zod/v4'

import { PLAN_RECORDED, ToolError } from '../errors.ts'
import {
  imageMimeType,
  preparedIndexPath,
  preparedTextPath,
  validAttachmentId,
} from '../inputs/attachments.ts'
import { loadSpec, lookup } from '../inputs/swagger.ts'
import { cutHead, truncate } from '../inputs/text.ts'
import { guessRoute } from '../preview/routes.ts'
import { deleteFile, resolveAbsolute } from './path-guard.ts'
import { planPointer } from './policy.ts'
import { checkedReport, writeReport } from './preview-feedback.ts'

export interface ToolDeps extends PreviewFeedbackDeps {
  check(
    chatId: string,
    opts?: {
      view?: boolean
      route?: string
      sweep?: boolean
      static?: boolean
    },
  ): Promise<PreviewReport & { view?: PreviewView }>
  repoRoot: string
  turnOf(chatId: string): number
  extraEditsOf?(chatId: string): Readonly<Record<string, number>>
  compactionsOf?(chatId: string): number
  wrote?(chatId: string): void
  shoot(
    chatId: string,
    o?: { route?: string; full?: boolean; scrollTo?: string; lint?: boolean },
  ): Promise<{
    files: string[]
    pngs: Buffer[]
    dropped: number
    report?: PreviewReport
  }>
  vision(chatId: string): boolean
  questions: QuestionBroker
  askGate?(chatId: string): string | null
  attachmentsOf?(chatId: string): AttachmentInfo[]
  attachmentFile?(chatId: string, a: AttachmentInfo): string
  preparedOf?(chatId: string): string
  extraReadRoots?(chatId: string): string[]
  lastReportOf?(chatId: string): PreviewReport | undefined
  briefOf?(chatId: string): string
  planOf?(chatId: string): AgentPlan | undefined
  recordPlan?(chatId: string, plan: AgentPlan): void
  waive?(chatId: string, error: string, quote: string): void
}

const routeSchema = z
  .string()
  .regex(/^\/(?!\/)\S*$/, 'route must be a panel path such as /stock/list')
  .optional()

export function sketchMcpServer(
  chatId: string,
  deps: ToolDeps,
): McpSdkServerConfigWithInstance {
  const result = (text: string, pointer = ''): CallToolResult => ({
    content: [
      { type: 'text', text: truncate(pointer ? `${pointer}\n${text}` : text) },
    ],
  })
  const scope = { repoRoot: deps.repoRoot, demo: deps.demoOf(chatId) }
  const protect =
    <Input>(
      handler: (input: Input, extra: unknown) => Promise<CallToolResult>,
    ) =>
    async (input: Input, extra: unknown): Promise<CallToolResult> => {
      const hadPlan = !!deps.planOf?.(chatId)
      let output: CallToolResult
      try {
        output = await handler(input, extra)
      } catch (error) {
        if (!(error instanceof ToolError)) throw error
        output = { ...result(error.message), isError: true }
      }
      const pointer = hadPlan ? await planPointer(chatId, deps) : ''
      if (pointer) {
        const first = output.content[0]
        if (first?.type === 'text')
          output.content[0] = result(first.text, pointer).content[0]!
        else output.content.unshift({ type: 'text', text: pointer })
      }
      return output
    }
  const planSchema = z.object({
    screens: z.array(z.string()),
    reshape: z.array(z.string()),
    create: z.array(z.string()),
  })
  async function validatePlan(plan: AgentPlan) {
    if (!deps.recordPlan) throw new ToolError('plan recording is unavailable')
    if (deps.planOf?.(chatId)) throw new ToolError(PLAN_RECORDED)
    for (const file of plan.create)
      await resolveAbsolute(file, { ...scope, write: true })
  }
  async function written(apply: Promise<string>): Promise<CallToolResult> {
    const applied = await apply
    deps.wrote?.(chatId)
    return result(`${applied}\n\n${await writeReport(chatId, deps)}`)
  }
  return createSdkMcpServer({
    name: 'sketch',
    // SEAM: register tools that find and reuse your panel's existing pages here, if you have them.
    tools: [
      tool(
        'delete_file',
        'Delete a demo file when it is no longer needed. Pass the path relative to your folder; removes only that file and checks the preview. Next, fix any reported broken imports or preview errors.',
        { path: z.string() },
        protect(async ({ path }) => written(deleteFile(scope, path))),
      ),
      tool(
        'check_preview',
        'Check build, runtime, console and design errors without editing files. With no route it visits every panel route (up to 8) in one pass and reports each route on its own; pass route (a panel path such as /stock/list) to check one page. Pass view: true for a 4 KB text snapshot of the first page or its active dialog, plus the page table facts. Use after edits or to diagnose a failed write check. design: and layout: lines are errors. Next, fix every error; when the layout is ready, take a screenshot.',
        { view: z.boolean().optional(), route: routeSchema },
        protect(async ({ view, route }) => {
          return result(
            await checkedReport(chatId, {
              ...deps,
              check: (id) =>
                deps.check(
                  id,
                  route
                    ? { view, route: guessRoute(route) }
                    : { view, sweep: true },
                ),
            }),
          )
        }),
        { annotations: { readOnlyHint: true } },
      ),
      tool(
        'screenshot',
        'Capture the preview after a layout change. Use full: true for the whole page in up to four 1440x1400 tiles, or scrollTo (a CSS selector) for one part in a 1440x900 viewport. Pass route (a panel path such as /stock/1) to capture that page instead of the first one. Saves screenshot references, returns every image only to vision models and appends the preview report of that page; changes no demo source. Next, compare with the request and any attached reference and fix layout mismatches.',
        {
          full: z.boolean().optional(),
          scrollTo: z.string().optional(),
          route: routeSchema,
        },
        protect(async ({ route, ...o }) => {
          const { files, pngs, dropped, report } = await deps.shoot(chatId, {
            ...o,
            route: route && guessRoute(route),
            lint: true,
          })
          const vision = deps.vision(chatId)
          const output = result(
            [
              `saved screenshot ${files.join(', ')}; ${dropped} tiles dropped${vision ? '' : ' (shown to the user; your model cannot see images)'}`,
              report &&
                (await checkedReport(chatId, {
                  ...deps,
                  check: async () => report,
                })),
            ]
              .filter(Boolean)
              .join('\n\n'),
          )
          if (vision)
            for (const png of pngs)
              output.content.push({
                type: 'image',
                mimeType: 'image/png',
                data: png.toString('base64'),
              })
          return output
        }),
        { annotations: { readOnlyHint: true } },
      ),
      tool(
        'ask_user',
        'Ask 1–3 screen-changing questions before the first Write or Edit. Each has 2–6 options, an optional multi choice and the default to use if skipped. Waits up to 10 minutes; timeout skips all questions. Include plan once with screens, existing files to reshape, and create files in leaves-first write order. Later tool results point back to this plan; do not restate it on each step. Next, implement the answers or stated defaults and end with a page that renders.',
        {
          questions: z.array(
            z.object({
              question: z.string(),
              options: z.array(
                z.object({
                  label: z.string(),
                  description: z.string().optional(),
                }),
              ),
              multi: z.boolean().optional(),
              default: z.string().optional(),
            }),
          ),
          plan: planSchema.optional(),
        },
        protect(async ({ questions, plan }, extra) => {
          const closed = deps.askGate?.(chatId)
          if (closed) throw new ToolError(closed)
          if (plan) await validatePlan(plan)
          const answers = await deps.questions.ask(
            chatId,
            deps.turnOf(chatId),
            questions,
            (extra as { signal: AbortSignal }).signal,
          )
          if (plan) deps.recordPlan!(chatId, plan)
          return result(
            JSON.stringify({
              answers,
              skipped: questions
                .filter((q) => !Object.hasOwn(answers, q.question))
                .map((q) => q.question),
              note: 'For each skipped question, proceed with the default you stated.',
            }),
          )
        }),
      ),
      tool(
        'record_plan',
        'Record a plan once for this turn when no screen-changing questions are needed; otherwise include plan in ask_user. Name screens, existing files to reshape, and create files in leaves-first write order (demo-relative paths). Changes no files. Later tool results end with a line "plan: next file X (k of n written)"; do not restate the plan on each step. Next, implement the plan in write order.',
        { plan: planSchema },
        protect(async ({ plan }) => {
          await validatePlan(plan)
          deps.recordPlan!(chatId, plan)
          return result(
            'Plan recorded for this turn. Follow the create files in write order.',
          )
        }),
      ),
      tool(
        'waive_rule',
        "Lift one house look rule the person explicitly asked to break. Pass error (the design: line as reported) and quote (the person's exact words asking for it, copied from their message). Accepted only when the quote is in the person's own messages; otherwise only the person can lift a rule. layout: errors, build and runtime errors cannot be waived. Next, build what they asked for and name the bent rule in the summary.",
        { error: z.string(), quote: z.string() },
        protect(async ({ error, quote }) => {
          if (!deps.waive) throw new ToolError('waivers are unavailable')
          try {
            deps.waive(chatId, error, quote)
          } catch (e) {
            throw new ToolError(e instanceof Error ? e.message : String(e))
          }
          return result(
            'Waived: that design error no longer fails the check or the turn gate.',
          )
        }),
      ),
      tool(
        'read_attachment',
        'Read an attachment in this chat by its roster id. Returns prepared text or a swagger index (head kept up to 32,768 characters), an image for vision models, or a Figma outline with its PNG when vision is available. Changes no files. Next, use its content and layout while keeping the panel look rules, and list reference differences in your summary.',
        { id: z.string() },
        protect(async ({ id }) => {
          const a = deps.attachmentsOf?.(chatId).find((a) => a.id === id)
          if (!a || !validAttachmentId(id))
            throw new ToolError(`attachment ${id} is not in this chat`)
          const output: CallToolResult = { content: [] }
          if (a.kind !== 'image') {
            const prepared = deps.preparedOf?.(chatId)
            if (!prepared)
              throw new ToolError(
                `prepared text is missing for attachment ${id}`,
              )
            const path = await resolveAbsolute(
              a.kind === 'swagger'
                ? preparedIndexPath(prepared, id)
                : preparedTextPath(prepared, id),
              { ...scope, write: false, extraReadRoots: [prepared] },
            )
            const text = await readFile(path, 'utf8').catch((error) => {
              if (error.code === 'ENOENT')
                throw new ToolError(
                  `${a.kind === 'swagger' ? 'index' : 'prepared text'} is missing for attachment ${id}`,
                )
              throw error
            })
            output.content.push({ type: 'text', text: cutHead(text, 32_768) })
          }
          if (
            a.kind === 'image' ||
            (a.kind === 'figma' && deps.vision(chatId))
          ) {
            if (!deps.vision(chatId))
              throw new ToolError('your model cannot see images')
            const file = deps.attachmentFile?.(chatId, a)
            if (!file)
              throw new ToolError(`image is missing for attachment ${id}`)
            const path = await resolveAbsolute(file, {
              ...scope,
              write: false,
              extraReadRoots: [dirname(file)],
            })
            const bytes = await readFile(path).catch((error) => {
              if (error.code === 'ENOENT')
                throw new ToolError(`image is missing for attachment ${id}`)
              throw error
            })
            const mimeType = imageMimeType(bytes)
            if (!mimeType)
              throw new ToolError(`unsupported image in attachment ${id}`)
            output.content.push({
              type: 'image',
              mimeType,
              data: bytes.toString('base64'),
            })
          }
          return output
        }),
        { annotations: { readOnlyHint: true } },
      ),
      tool(
        'api_spec',
        'Read one operation (operationId or METHOD path), schema with one-level references, or tag index from this chat’s attached swagger specs. Supply exactly one of operation, schema or tag; use attachment to disambiguate ids reported for duplicate names. Returns head-capped details, never the raw spec, and changes no files. Next, use the exact fields, types, enums and filters for mocks and screens; put // operation: <key> above each mock hook and explain added fields in your summary.',
        {
          operation: z.string().optional(),
          schema: z.string().optional(),
          tag: z.string().optional(),
          attachment: z.string().optional(),
        },
        protect(async ({ operation, schema, tag, attachment }) => {
          if (
            [operation, schema, tag].filter((value) => value !== undefined)
              .length !== 1
          )
            throw new ToolError(
              'api_spec takes exactly one of operation, schema or tag',
            )
          const query =
            operation !== undefined
              ? { operation }
              : schema !== undefined
                ? { schema }
                : { tag: tag! }
          if (!Object.values(query)[0].trim())
            throw new ToolError(
              'api_spec needs a non-empty operation, schema or tag',
            )
          const attachments = (deps.attachmentsOf?.(chatId) ?? []).filter(
            (a) =>
              a.kind === 'swagger' &&
              (attachment === undefined || a.id === attachment),
          )
          if (attachment !== undefined && !attachments.length)
            throw new ToolError(
              `swagger attachment ${attachment} is not in this chat`,
            )
          const matches: { id: string; text: string }[] = []
          for (const a of attachments) {
            if (!validAttachmentId(a.id))
              throw new ToolError(`invalid swagger attachment id ${a.id}`)
            const file = deps.attachmentFile?.(chatId, a)
            if (!file)
              throw new ToolError(
                `swagger file is missing for attachment ${a.id}`,
              )
            const path = await resolveAbsolute(file, {
              ...scope,
              write: false,
              extraReadRoots: [dirname(file)],
            })
            let spec: Record<string, unknown>
            try {
              spec = await loadSpec(path)
            } catch {
              throw new ToolError(`could not read swagger attachment ${a.id}`)
            }
            const text = lookup(spec, query)
            if (!/^(Operation|Schema|Tag) not found:/.test(text))
              matches.push({ id: a.id, text })
          }
          if (matches.length > 1)
            throw new ToolError(
              `Name found in swagger attachments: ${matches.map((a) => a.id).join(', ')}. Call api_spec again with attachment.`,
            )
          if (!matches.length)
            throw new ToolError(
              'No matching operation, schema or tag in this chat’s swagger attachments',
            )
          return { content: [{ type: 'text', text: matches[0].text }] }
        }),
        { annotations: { readOnlyHint: true } },
      ),
    ],
  })
}
