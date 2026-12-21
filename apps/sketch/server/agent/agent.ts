import type {
  AgentConnection,
  ChatLocale,
  Effort,
} from '../../shared/protocol.ts'
import type { SketchEnv } from '../env.ts'
import type { ToolGate } from '../tools/policy.ts'
import type { ToolDeps } from '../tools/sdk-tools.ts'
import type { ModelInfo } from './models.ts'

import { createHash } from 'node:crypto'
import { resolve } from 'node:path'

import { BONYAD_MCP, demoDir, READ_ROOTS } from '../paths.ts'
import { policyHooks } from '../tools/policy.ts'
import { sketchMcpServer } from '../tools/sdk-tools.ts'
import { buildInstructions } from './instructions.ts'
import {
  DEFAULT_CONTEXT_WINDOW,
  DEFAULT_MAX_OUTPUT,
  fetchModels,
} from './models.ts'
import { ChatQuery, queryOptions } from './sdk.ts'

/** A person's own endpoint gave no model list: wrong URL, key or network. */
export class AgentUnreachableError extends Error {
  constructor() {
    super('agent_unreachable')
  }
}

export interface ConnectedModels {
  models: ModelInfo[]
  defaultModel: string
}
export interface SketchAgent extends ConnectedModels {
  /** The models of a person's own endpoint (cached a few minutes); rejects when it is unreachable. */
  connect(connection: AgentConnection): Promise<ConnectedModels>
  open(o: {
    /** A person's own endpoint, with its models from `connect`; the server's when left out. */
    connection?: AgentConnection
    models?: ModelInfo[]
    chatId: string
    model: string
    effort?: Effort
    /** The chat's language; Persian when left out. */
    locale?: ChatLocale
    first: string
    resume: boolean
    sdkSessionId?: string
    deps: ToolDeps
    gate: ToolGate
  }): ChatQuery
  close(): Promise<void>
}
export async function createSketchAgent(o: {
  env: SketchEnv
  repoRoot: string
}): Promise<SketchAgent> {
  const { list: models } = await fetchModels(o.env)
  const queries = new Set<ChatQuery>()
  // Keyed by a hash, so no key sits in the map's keys; entries hold the key only in memory.
  const connected = new Map<
    string,
    { at: number; models: Promise<ModelInfo[]> }
  >()
  const envOf = (connection?: AgentConnection) =>
    connection
      ? { ...o.env, baseUrl: connection.baseUrl, apiKey: connection.apiKey }
      : o.env
  const connect = async (
    connection: AgentConnection,
  ): Promise<ConnectedModels> => {
    const key = createHash('sha256')
      .update(`${connection.baseUrl}\n${connection.apiKey ?? ''}`)
      .digest('hex')
    let entry = connected.get(key)
    if (!entry || Date.now() - entry.at > 10 * 60_000) {
      entry = {
        at: Date.now(),
        models: fetchModels(envOf(connection), fetch, { strict: true }).then(
          (result) => result.list,
        ),
      }
      connected.set(key, entry)
      entry.models.catch(() => connected.delete(key))
    }
    const list = await entry.models.catch(() => {
      throw new AgentUnreachableError()
    })
    return {
      models: list,
      defaultModel: list.some((m) => m.id === o.env.model)
        ? o.env.model
        : list[0]!.id,
    }
  }
  return {
    models,
    defaultModel: o.env.model,
    connect,
    open(input) {
      for (const q of queries) if (q.closed) queries.delete(q)
      const list = input.connection ? (input.models ?? []) : models
      const model = list.find((m) => m.id === input.model) ?? {
        id: input.connection ? input.model : o.env.model,
        vision: false,
        contextWindow: DEFAULT_CONTEXT_WINDOW,
        maxOutputTokens: DEFAULT_MAX_OUTPUT,
        efforts: [],
      }
      const q = new ChatQuery(
        queryOptions({
          env: envOf(input.connection),
          model,
          chatId: input.chatId,
          demoDir: demoDir(input.chatId),
          resume: input.resume,
          sdkSessionId: input.sdkSessionId,
          effort: input.effort,
          systemPrompt: buildInstructions({
            demoDir: demoDir(input.chatId),
            readRoots: READ_ROOTS.map((r) => resolve(o.repoRoot, r)),
            vision: model.vision,
            locale: input.locale ?? 'fa',
          }),
          mcpServers: {
            sketch: sketchMcpServer(input.chatId, input.deps),
            ...Object.fromEntries(
              Object.entries(BONYAD_MCP).map(([name, entry]) => [
                name,
                {
                  type: 'stdio' as const,
                  command: process.execPath,
                  args: [entry],
                },
              ]),
            ),
          },
          hooks: policyHooks(input.chatId, input.deps, input.gate),
          abort: new AbortController(),
        }),
        input.first,
      )
      queries.add(q)
      return q
    },
    async close() {
      await Promise.allSettled([...queries].map((q) => q.close()))
    },
  }
}
