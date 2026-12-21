import type { Effort } from '../../shared/protocol.ts'
import type { SketchEnv } from '../env.ts'
import type { ToolGate } from '../tools/policy.ts'
import type { ToolDeps } from '../tools/sdk-tools.ts'
import type { ModelInfo } from './models.ts'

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

export interface SketchAgent {
  models: ModelInfo[]
  defaultModel: string
  open(o: {
    chatId: string
    model: string
    effort?: Effort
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
  return {
    models,
    defaultModel: o.env.model,
    open(input) {
      for (const q of queries) if (q.closed) queries.delete(q)
      const model = models.find((m) => m.id === input.model) ?? {
        id: o.env.model,
        vision: false,
        contextWindow: DEFAULT_CONTEXT_WINDOW,
        maxOutputTokens: DEFAULT_MAX_OUTPUT,
        efforts: [],
      }
      const q = new ChatQuery(
        queryOptions({
          env: o.env,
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
