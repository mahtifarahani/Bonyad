import type { PreviewFeedbackDeps } from './preview-feedback.ts'
import type { Options } from '@anthropic-ai/claude-agent-sdk'

import { readFile, stat } from 'node:fs/promises'
import { isAbsolute, relative } from 'node:path'

import { ToolError } from '../errors.ts'
import { truncate } from '../inputs/text.ts'
import { checkFileIcons } from '../lint/icons.ts'
import { MAX_WRITE_BYTES, resolveAbsolute } from './path-guard.ts'
import { writeReport } from './preview-feedback.ts'

export interface AgentPlan {
  screens: string[]
  reshape: string[]
  create: string[]
}

interface PolicyDeps extends PreviewFeedbackDeps {
  repoRoot: string
  turnOf(chatId: string): number
  extraEditsOf?(chatId: string): Readonly<Record<string, number>>
  extraReadRoots?(chatId: string): string[]
  compactionsOf?(chatId: string): number
  wrote?(chatId: string): void
  planOf?(chatId: string): AgentPlan | undefined
}

export async function planPointer(
  chatId: string,
  deps: Pick<PolicyDeps, 'planOf' | 'demoOf' | 'repoRoot'>,
): Promise<string> {
  const plan = deps.planOf?.(chatId)
  if (!plan) return ''
  let count = 0
  let next: string | undefined
  for (const file of plan.create) {
    try {
      const path = await resolveAbsolute(file, {
        demo: deps.demoOf(chatId),
        repoRoot: deps.repoRoot,
        write: true,
      })
      if ((await stat(path)).isFile()) {
        count++
        continue
      }
    } catch (error) {
      if (
        !(error instanceof ToolError) &&
        (error as NodeJS.ErrnoException).code !== 'ENOENT'
      )
        throw error
    }
    next ??= file
  }
  return next
    ? `plan: next file ${next} (${count} of ${plan.create.length} written)`
    : `plan: all ${plan.create.length} create files written; run check_preview`
}

export type ToolGate = (chatId: string) => string | null

export function policyHooks(
  chatId: string,
  deps: PolicyDeps,
  gate: ToolGate,
): Options['hooks'] {
  let turn: number
  const edits = new Map<string, number>()
  const reads = new Map<string, string>()
  const pendingEdits = new Map<string, string>()
  let compactions = 0
  const forgetReads = (file: string) => {
    for (const key of reads.keys())
      if (JSON.parse(key)[0] === file) reads.delete(key)
  }
  const syncTurn = () => {
    const current = deps.turnOf(chatId)
    if (turn !== current) {
      turn = current
      edits.clear()
      reads.clear()
      pendingEdits.clear()
    }
  }
  return {
    PreToolUse: [
      {
        hooks: [
          async (input) => {
            if (input.hook_event_name !== 'PreToolUse') return {}
            const deny = (reason: string) => ({
              hookSpecificOutput: {
                hookEventName: 'PreToolUse' as const,
                permissionDecision: 'deny' as const,
                permissionDecisionReason: reason,
              },
            })
            const reason = gate(chatId)
            if (reason !== null) return deny(reason)
            const name = input.tool_name
            // Bonyad's docs servers (bonyad-ui, bonyad-ravand) are read-only, except the scaffold,
            // which only returns file contents: the agent still writes them with Write.
            if (/^mcp__(?:sketch|bonyad-ui|bonyad-ravand)__/.test(name))
              return {}
            if (!['Read', 'Write', 'Edit', 'Glob', 'Grep'].includes(name))
              return deny(`tool is not allowed: ${name}`)
            const args = input.tool_input as Record<string, unknown>
            try {
              const search = name === 'Glob' || name === 'Grep'
              const p = search ? (args.path ?? '.') : args.file_path
              if (typeof p !== 'string')
                throw new ToolError('path must be a string')
              const abs = await resolveAbsolute(p, {
                demo: deps.demoOf(chatId),
                repoRoot: deps.repoRoot,
                write: name === 'Write' || name === 'Edit',
                extraReadRoots: deps.extraReadRoots?.(chatId),
              })
              if (search) {
                const pattern = name === 'Glob' ? args.pattern : args.glob
                if (
                  typeof pattern === 'string' &&
                  (isAbsolute(pattern) || pattern.includes('..'))
                )
                  throw new ToolError(`path leaves its folder: ${pattern}`)
              }
              let content: string | undefined
              if (name === 'Write') {
                if (typeof args.content !== 'string')
                  throw new ToolError('content must be a string')
                content = args.content
              }
              if (name === 'Edit') {
                if (
                  typeof args.old_string !== 'string' ||
                  typeof args.new_string !== 'string'
                )
                  throw new ToolError('Edit requires old_string and new_string')
                const current = await readFile(abs, 'utf8').catch(() => '')
                const replacement = args.new_string
                content =
                  args.replace_all === true
                    ? current.replaceAll(args.old_string, () => replacement)
                    : current.replace(args.old_string, () => replacement)
              }
              if (
                content !== undefined &&
                Buffer.byteLength(content) > MAX_WRITE_BYTES
              )
                throw new ToolError(
                  `file too large: ${Buffer.byteLength(content)} bytes (max ${MAX_WRITE_BYTES})`,
                )
              syncTurn()
              const rel = relative(deps.demoOf(chatId), abs)
              const inDemo =
                rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel)
              if (inDemo && name === 'Edit') {
                const count = edits.get(abs) ?? 0
                const cap = 3 + (deps.extraEditsOf?.(chatId)[abs] ?? 0)
                if (count >= cap) {
                  // A fresh read is useful after the budget denial, even if content is unchanged.
                  forgetReads(abs)
                  return deny(
                    `Edit budget reached for ${rel}. You created this file: rewrite it whole with one Write now. Do not leave the turn with a broken preview.`,
                  )
                }
                if (pendingEdits.has(abs))
                  return deny(
                    `Edit already in progress for ${rel}. Wait for its result before editing this file again.`,
                  )
                pendingEdits.set(abs, input.tool_use_id)
              }
              if (inDemo && name === 'Read') {
                const compacted = deps.compactionsOf?.(chatId) ?? 0
                if (compacted !== compactions) {
                  compactions = compacted
                  reads.clear()
                }
                const info = await stat(abs, { bigint: true }).catch(
                  (error) => {
                    if (error.code === 'ENOENT') return null
                    throw error
                  },
                )
                if (info?.isFile()) {
                  const version = `${info.dev}:${info.ino}:${info.size}:${info.mtimeNs}:${info.ctimeNs}`
                  if (
                    reads.get(
                      JSON.stringify([
                        abs,
                        args.offset ?? null,
                        args.limit ?? null,
                      ]),
                    ) === version
                  )
                    return deny(
                      `Read denied for ${rel}: the content is already in context and unchanged in this chat turn. Use it without re-reading; read again only after the file changes.`,
                    )
                }
              }
              return {}
            } catch (error) {
              return deny(
                error instanceof Error ? error.message : String(error),
              )
            }
          },
        ],
      },
    ],
    PostToolUseFailure: [
      {
        hooks: [
          async (input) => {
            if (
              input.hook_event_name !== 'PostToolUseFailure' ||
              input.tool_name.startsWith('mcp__sketch__')
            )
              return {}
            if (input.tool_name === 'Edit') {
              const args = input.tool_input as { file_path: string }
              const file = await resolveAbsolute(args.file_path, {
                demo: deps.demoOf(chatId),
                repoRoot: deps.repoRoot,
                write: true,
              })
              syncTurn()
              if (pendingEdits.get(file) === input.tool_use_id)
                pendingEdits.delete(file)
              forgetReads(file)
            }
            const additionalContext = await planPointer(chatId, deps)
            return additionalContext
              ? {
                  hookSpecificOutput: {
                    hookEventName: 'PostToolUseFailure' as const,
                    additionalContext,
                  },
                }
              : {}
          },
        ],
      },
    ],
    PostToolUse: [
      {
        hooks: [
          async (input) => {
            if (
              input.hook_event_name !== 'PostToolUse' ||
              input.tool_name.startsWith('mcp__sketch__')
            )
              return {}
            const context = async (text = '') => {
              const additionalContext = truncate(
                [await planPointer(chatId, deps), text]
                  .filter(Boolean)
                  .join('\n\n'),
              )
              return additionalContext
                ? {
                    hookSpecificOutput: {
                      hookEventName: 'PostToolUse' as const,
                      additionalContext,
                    },
                  }
                : {}
            }
            if (!['Read', 'Write', 'Edit'].includes(input.tool_name))
              return context()
            const args = input.tool_input as {
              file_path: string
              offset?: number
              limit?: number
            }
            const demo = deps.demoOf(chatId)
            const file = await resolveAbsolute(args.file_path, {
              demo,
              repoRoot: deps.repoRoot,
              write: input.tool_name !== 'Read',
              extraReadRoots: deps.extraReadRoots?.(chatId),
            })
            syncTurn()
            const rel = relative(demo, file)
            if (rel === '..' || rel.startsWith('../') || isAbsolute(rel))
              return context()
            if (input.tool_name === 'Read') {
              // A full read is the guard the Edit budget exists for.
              if (args.offset === undefined && args.limit === undefined)
                edits.delete(file)
              const info = await stat(file, { bigint: true })
              if (info.isFile())
                reads.set(
                  JSON.stringify([
                    file,
                    args.offset ?? null,
                    args.limit ?? null,
                  ]),
                  `${info.dev}:${info.ino}:${info.size}:${info.mtimeNs}:${info.ctimeNs}`,
                )
              return context()
            }
            if (input.tool_name === 'Edit') {
              pendingEdits.delete(file)
              edits.set(file, (edits.get(file) ?? 0) + 1)
            }
            forgetReads(file)
            deps.wrote?.(chatId)
            const icons = await checkFileIcons(file, rel)
            return context(
              [icons, await writeReport(chatId, deps, rel)]
                .filter(Boolean)
                .join('\n\n'),
            )
          },
        ],
      },
    ],
  }
}
