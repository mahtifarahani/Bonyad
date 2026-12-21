import type { ModelInfo } from '../server/agent/models.ts'

import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { createSdkMcpServer, query, tool } from '@anthropic-ai/claude-agent-sdk'

import {
  DEFAULT_CONTEXT_WINDOW,
  DEFAULT_MAX_OUTPUT,
} from '../server/agent/models.ts'
import { queryOptions } from '../server/agent/sdk.ts'
import { readEnv } from '../server/env.ts'

const RED_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAb0lEQVR4nO3PAQkAAAyEwO9feoshgnABdLep8QUNyPEFDcjxBQ3I8QUNyPEFDcjxBQ3I8QUNyPEFDcjxBQ3I8QUNyPEFDcjxBQ3I8QUNyPEFDcjxBQ3I8QUNyPEFDcjxBQ3I8QUNyPEFDcjxBQ3IPanc8OLDQitxAAAAAElFTkSuQmCC'
const PROMPT =
  'Call mcp__smoke__square, then answer with only the colour you see, in English.'

const env = readEnv()
const model: ModelInfo = {
  id: env.model,
  vision: true,
  efforts: [],
  contextWindow: DEFAULT_CONTEXT_WINDOW,
  maxOutputTokens: DEFAULT_MAX_OUTPUT,
}

async function run(): Promise<boolean> {
  let delivered = false
  const smoke = createSdkMcpServer({
    name: 'smoke',
    tools: [
      tool('square', 'Returns a small square image.', {}, async () => {
        delivered = true
        return {
          content: [{ type: 'image', mimeType: 'image/png', data: RED_PNG }],
        }
      }),
    ],
  })
  const root = mkdtempSync(join(tmpdir(), 'sketch-image-smoke-'))
  try {
    const options = queryOptions({
      env,
      model,
      chatId: crypto.randomUUID(),
      demoDir: root,
      resume: false,
      systemPrompt: 'You are a test harness. Follow the instruction exactly.',
      mcpServers: { smoke },
      hooks: {},
      abort: new AbortController(),
    })
    let reply = ''
    for await (const message of query({
      prompt: PROMPT,
      options: {
        ...options,
        allowedTools: ['mcp__smoke__*'],
        maxTurns: 4,
        extraArgs: {},
      },
    })) {
      if (message.type === 'result' && message.subtype === 'success')
        reply = message.result
    }
    return (
      delivered && reply.trim().toLowerCase().replace(/[.!]$/, '') === 'red'
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

let passes = 0
for (let i = 0; i < 3; i++) {
  try {
    if (await run()) passes++
  } catch (error) {
    console.error(
      `run ${i + 1} failed: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}
console.log(`image-smoke: ${passes}/3`)
process.exitCode = passes >= 2 ? 0 : 1
