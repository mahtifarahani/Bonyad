import type { ChatEventBody } from '../../shared/protocol.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { isAbsolute, relative, resolve } from 'node:path'

import { MAX_TURNS } from '../agent/sdk.ts'

export function displayToolName(name: string): string {
  return name.replace(/^mcp__sketch__/, '')
}

// Anthropic input_tokens excludes cached tokens; count them like the OpenAI wire does.
export function inputTokensWithCache(usage: {
  input_tokens?: number | null
  cache_read_input_tokens?: number | null
  cache_creation_input_tokens?: number | null
}): number {
  return (
    (usage.input_tokens ?? 0) +
    (usage.cache_read_input_tokens ?? 0) +
    (usage.cache_creation_input_tokens ?? 0)
  )
}

type Usage = {
  input_tokens?: number | null
  output_tokens?: number | null
  cache_read_input_tokens?: number | null
  cache_creation_input_tokens?: number | null
}
// Usage seen in the stream so far, per assistant message.
export type PartialUsage = Map<
  string,
  { inputTokens: number; outputTokens: number }
>

export function observeUsage(
  partial: PartialUsage,
  key: string,
  usage: Usage,
): void {
  const previous = partial.get(key) ?? { inputTokens: 0, outputTokens: 0 }
  partial.set(key, {
    inputTokens:
      usage.input_tokens == null
        ? previous.inputTokens
        : inputTokensWithCache(usage),
    outputTokens: usage.output_tokens ?? previous.outputTokens,
  })
}

// Interrupted SDK results can report zero despite usage already seen in the stream.
export function reconcileResultUsage(
  state: TurnMapState,
  partial: PartialUsage,
  usage: Usage & { output_tokens: number },
): void {
  const seen = [...partial.values()]
  state.inputTokens += Math.max(
    0,
    seen.reduce((sum, u) => sum + u.inputTokens, 0) -
      inputTokensWithCache(usage),
  )
  state.outputTokens += Math.max(
    0,
    seen.reduce((sum, u) => sum + u.outputTokens, 0) - usage.output_tokens,
  )
  partial.clear()
}

export function foldPartialUsage(
  state: TurnMapState,
  partial: PartialUsage,
): void {
  for (const usage of partial.values()) {
    state.inputTokens += usage.inputTokens
    state.outputTokens += usage.outputTokens
  }
}

export function replayUuid(m: SDKMessage): string | undefined {
  return m.type === 'user' &&
    'isReplay' in m &&
    m.isReplay === true &&
    m.uuid &&
    typeof m.message.content === 'string'
    ? m.uuid
    : undefined
}

export interface TurnMapState {
  turn: number
  demoDir: string
  pending: Set<string>
  tools: Map<string, { name: string; startedAt: number }>
  blocks: Map<
    number,
    {
      id: string
      name: string
      input: unknown
      json: string
      startedAt: number
    }
  >
  inputTokens: number
  outputTokens: number
  steps: number
  now: () => number
}
export function newTurnMapState(turn: number, demoDir: string): TurnMapState {
  return {
    turn,
    demoDir,
    pending: new Set(),
    tools: new Map(),
    blocks: new Map(),
    inputTokens: 0,
    outputTokens: 0,
    steps: 0,
    now: Date.now,
  }
}
export function sdkResult(m: SDKMessage): {
  stopReason: string
  error?: { name: string; message: string }
} {
  if (m.type !== 'result') return { stopReason: 'error' }
  if (m.subtype === 'success')
    return m.is_error
      ? {
          stopReason: 'error',
          error: { name: 'Error', message: m.result || 'Model request failed' },
        }
      : { stopReason: 'end_turn' }
  return {
    stopReason: 'error',
    error: {
      name: 'Error',
      message:
        m.subtype === 'error_max_turns'
          ? `turn stopped after ${MAX_TURNS} steps, send a message to continue`
          : m.errors?.join('\n') || m.subtype,
    },
  }
}
export function mapSdkMessage(m: SDKMessage, s: TurnMapState): ChatEventBody[] {
  if ('parent_tool_use_id' in m && m.parent_tool_use_id) return []
  const turn = s.turn
  const start = (
    id: string,
    name: string,
    input: unknown,
    startedAt = s.now(),
  ): ChatEventBody[] => {
    if (s.tools.has(id)) return []
    const args = (input ?? {}) as Record<string, unknown>
    let label = String(
      args.file_path ??
        args.pattern ??
        args.path ??
        (args.questions as { question: string }[] | undefined)?.[0]?.question ??
        name,
    )
    if (isAbsolute(label) || name === 'Write' || name === 'Edit')
      label = relative(s.demoDir, resolve(s.demoDir, label))
    s.tools.set(id, { name: displayToolName(name), startedAt })
    return [
      {
        type: 'tool_start',
        turn,
        callId: id,
        name: displayToolName(name),
        label: label,
        input: Object.fromEntries(
          ['file_path', 'page', 'as', 'candidate', 'reason'].flatMap((key) =>
            typeof args[key] === 'string' ? [[key, args[key] as string]] : [],
          ),
        ),
      },
    ]
  }
  if (m.type === 'stream_event') {
    const e = m.event
    // One message_start per model request; the CLI's num_turns counts more than requests.
    if (e.type === 'message_start') s.steps++
    if (
      e.type === 'content_block_start' &&
      e.content_block.type === 'tool_use'
    ) {
      s.blocks.set(e.index, {
        id: e.content_block.id,
        name: e.content_block.name,
        input: e.content_block.input,
        json: '',
        startedAt: s.now(),
      })
    } else if (e.type === 'content_block_delta') {
      if (e.delta.type === 'text_delta')
        return [{ type: 'text', turn, delta: e.delta.text }]
      if (e.delta.type === 'thinking_delta')
        return [{ type: 'reasoning', turn, delta: e.delta.thinking }]
      if (e.delta.type === 'input_json_delta') {
        const b = s.blocks.get(e.index)
        if (b) b.json += e.delta.partial_json
      }
    } else if (e.type === 'content_block_stop') {
      const b = s.blocks.get(e.index)
      s.blocks.delete(e.index)
      if (b) {
        let input = b.input
        try {
          if (b.json) input = JSON.parse(b.json)
        } catch {}
        return start(b.id, b.name, input, b.startedAt)
      }
    }
  } else if (m.type === 'assistant') {
    return m.message.content.flatMap((b) =>
      b.type === 'tool_use' ? start(b.id, b.name, b.input) : [],
    )
  } else if (m.type === 'user') {
    const uuid = replayUuid(m)
    if (uuid) s.pending.delete(uuid)
    if (!Array.isArray(m.message.content)) return []
    return m.message.content.flatMap((b) => {
      if (b.type !== 'tool_result') return []
      const tool = s.tools.get(b.tool_use_id)
      if (!tool) return []
      const content =
        typeof b.content === 'string'
          ? b.content
          : (b.content ?? [])
              .map((c) => (c.type === 'text' ? c.text : ''))
              .join('\n')
      const shot = /saved screenshot (\S+\.png)/.exec(content)?.[1]
      return [
        {
          type: 'tool_end' as const,
          turn,
          callId: b.tool_use_id,
          name: tool.name,
          isError: b.is_error ?? false,
          content: content.slice(0, 2048),
          durationMs: s.now() - tool.startedAt,
          ...(shot ? { shot } : {}),
        },
      ]
    })
  } else if (m.type === 'result') {
    s.inputTokens += inputTokensWithCache(m.usage)
    s.outputTokens += m.usage.output_tokens
    if (s.pending.size === 0) {
      const result = sdkResult(m)
      return [
        {
          type: 'turn_end',
          turn,
          stopReason: result.stopReason,
          ...(result.error ? { error: result.error.message } : {}),
          previewOk: null,
        },
      ]
    }
  }
  return []
}
