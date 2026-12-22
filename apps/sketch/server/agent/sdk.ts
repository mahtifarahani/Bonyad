import type { Effort } from '../../shared/protocol.ts'
import type { SketchEnv } from '../env.ts'
import type { ModelInfo } from './models.ts'
import type {
  McpServerConfig,
  Options,
  Query,
  SDKMessage,
  SDKUserMessage,
} from '@anthropic-ai/claude-agent-sdk'

import { randomUUID } from 'node:crypto'

import { query } from '@anthropic-ai/claude-agent-sdk'

import { CLAUDE_DIR, STATE_DIR } from '../paths.ts'

// A panel of five or six screens takes 45 to 70 steps.
export const MAX_TURNS = 80

export function sdkEnv(
  env: SketchEnv,
  model: ModelInfo,
): Record<string, string> {
  return {
    ...(process.env.PATH === undefined ? {} : { PATH: process.env.PATH }),
    ...(process.env.HOME === undefined ? {} : { HOME: process.env.HOME }),
    ANTHROPIC_BASE_URL: env.baseUrl.replace(/\/+$/, '').replace(/\/v1$/, ''),
    ANTHROPIC_AUTH_TOKEN: env.apiKey ?? '',
    ANTHROPIC_MODEL: model.id,
    ANTHROPIC_DEFAULT_HAIKU_MODEL: model.id,
    ANTHROPIC_DEFAULT_SONNET_MODEL: model.id,
    ANTHROPIC_DEFAULT_OPUS_MODEL: model.id,
    CLAUDE_CONFIG_DIR: CLAUDE_DIR,
    XDG_CONFIG_HOME: STATE_DIR,
    CLAUDE_CODE_MAX_CONTEXT_TOKENS: String(model.contextWindow),
    CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(
      Math.min(model.maxOutputTokens, model.contextWindow - 1),
    ),
    ...(env.fast === false
      ? {}
      : {
          CLAUDE_CODE_EXTRA_BODY: JSON.stringify({ service_tier: 'priority' }),
        }),
    CLAUDE_CODE_MAX_RETRIES: '3',
    CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS: '1',
    CLAUDE_CODE_ATTRIBUTION_HEADER: '0',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    DISABLE_TELEMETRY: '1',
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
  }
}

export function queryOptions(o: {
  env: SketchEnv
  model: ModelInfo
  chatId: string
  demoDir: string
  resume: boolean
  sdkSessionId?: string
  systemPrompt: string
  mcpServers: Record<string, McpServerConfig>
  hooks: Options['hooks']
  abort: AbortController
  effort?: Effort
}): Options {
  return {
    env: sdkEnv(o.env, o.model),
    model: o.model.id,
    cwd: o.demoDir,
    title: 'sketch',
    ...(o.resume
      ? { resume: o.sdkSessionId ?? o.chatId }
      : { sessionId: o.sdkSessionId ?? o.chatId }),
    systemPrompt: o.systemPrompt,
    settingSources: [],
    strictMcpConfig: true,
    ...(o.effort ? { effort: o.effort } : {}),
    maxTurns: MAX_TURNS,
    includePartialMessages: true,
    tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep'],
    allowedTools: [
      'Read',
      'Write',
      'Edit',
      'Glob',
      'Grep',
      'mcp__sketch__*',
      'mcp__bonyad-ui__*',
      'mcp__bonyad-ravand__*',
    ],
    disallowedTools: [
      'Bash',
      'BashOutput',
      'KillShell',
      'WebFetch',
      'WebSearch',
      'Agent',
      'Task',
      'NotebookEdit',
      'TodoWrite',
      'AskUserQuestion',
      'ExitPlanMode',
    ],
    extraArgs: { 'replay-user-messages': null },
    mcpServers: o.mcpServers,
    hooks: o.hooks,
    abortController: o.abort,
  }
}

export function cannotResume(message: string): boolean {
  return /no conversation found|(?:cannot|could not|unable to|failed to) resume|(?:session|transcript).*(?:not found|does not exist|missing)/i.test(
    message,
  )
}

export class ChatQuery {
  readonly firstUuid: string
  resumeFailed = false
  onProgress?: (toolsRunning: boolean) => void
  #activeTools = new Set<string>()
  #closed = false
  #queue: SDKUserMessage[] = []
  #wake: (() => void) | undefined
  #query: Query
  #abort: AbortController

  constructor(options: Options, first: string) {
    this.#abort = options.abortController ?? new AbortController()
    this.firstUuid = this.push(first)
    this.#query = query({
      options: {
        ...options,
        abortController: this.#abort,
        hooks: {
          ...options.hooks,
          PreToolUse: [
            ...(options.hooks?.PreToolUse ?? []),
            {
              hooks: [
                async (input) => {
                  if (input.hook_event_name === 'PreToolUse') {
                    this.#activeTools.add(input.tool_use_id)
                    this.onProgress?.(true)
                  }
                  return {}
                },
              ],
            },
          ],
        },
        stderr: (data) => {
          if (options.resume && cannotResume(data)) this.resumeFailed = true
          options.stderr?.(data)
        },
      },
      prompt: this.#input(),
    })
  }

  get closed(): boolean {
    return this.#closed
  }

  push(text: string): string {
    if (this.#closed) throw new Error('Chat query is closed')
    const uuid = randomUUID()
    this.#queue.push({
      type: 'user',
      uuid,
      session_id: '',
      parent_tool_use_id: null,
      message: { role: 'user', content: text },
    })
    this.#wake?.()
    return uuid
  }

  async *#input(): AsyncGenerator<SDKUserMessage> {
    while (!this.#closed) {
      const message = this.#queue.shift()
      if (message) yield message
      else
        await new Promise<void>((resolve) => {
          this.#wake = resolve
        })
    }
  }

  async *messages(): AsyncIterable<SDKMessage> {
    for await (const message of this.#query) {
      // Tool results arrive after post-tool hooks, which can also run preview checks.
      if (message.type === 'user' && Array.isArray(message.message.content)) {
        for (const block of message.message.content)
          if (block.type === 'tool_result')
            this.#activeTools.delete(block.tool_use_id)
        this.onProgress?.(this.#activeTools.size > 0)
      } else if (message.type === 'result') {
        this.#activeTools.clear()
        this.onProgress?.(false)
      }
      yield message
    }
  }

  async interrupt(timeoutMs = 2000): Promise<void> {
    if (this.#closed) return
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([
        this.#query.interrupt(),
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, timeoutMs)
        }),
      ])
    } finally {
      clearTimeout(timer)
      await this.close()
    }
  }

  async close(): Promise<void> {
    if (this.#closed) return
    this.#closed = true
    this.onProgress = undefined
    this.#activeTools.clear()
    this.#queue = []
    this.#wake?.()
    try {
      this.#query.close()
    } finally {
      this.#abort.abort()
    }
  }
}
