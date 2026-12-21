import type { Effort } from '../shared/protocol.ts'

import { EFFORTS } from '../shared/protocol.ts'

export interface SketchEnv {
  baseUrl: string
  apiKey: string | undefined
  model: string
  /** AGENT_EFFORT: the default reasoning effort, for models that support it. */
  effort?: Effort
  port: number
  previewPort: number
  maxActive: number
  host: string
  stallMs: number
  debugInit: boolean
  fast?: boolean
}

const DEFAULT_STALL_MS = 180_000

export function agentConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.AGENT_BASE_URL?.trim())
}

export function browserLaunchOptions(env: NodeJS.ProcessEnv = process.env) {
  return env.SKETCH_BROWSER_EXECUTABLE
    ? { executablePath: env.SKETCH_BROWSER_EXECUTABLE }
    : { channel: env.SKETCH_BROWSER_CHANNEL ?? 'chrome' }
}

export function readEnv(env: NodeJS.ProcessEnv = process.env): SketchEnv {
  const required = (name: string) => {
    const value = env[name]?.trim()
    if (!value) throw new Error(`${name} is not set`)
    return value
  }
  const port = (name: string, fallback: number) => {
    if (env[name] === undefined) return fallback
    const value = Number(env[name])
    if (!Number.isInteger(value) || value < 1 || value > 65535) {
      throw new Error(`${name} must be an integer from 1 to 65535`)
    }
    return value
  }
  const maxActive =
    env.SKETCH_MAX_ACTIVE === undefined ? 3 : Number(env.SKETCH_MAX_ACTIVE)
  if (!Number.isInteger(maxActive) || maxActive < 1 || maxActive > 16)
    throw new Error('SKETCH_MAX_ACTIVE must be an integer from 1 to 16')
  const effort = env.AGENT_EFFORT?.trim() || undefined
  if (effort && !(EFFORTS as readonly string[]).includes(effort))
    throw new Error(`AGENT_EFFORT must be one of ${EFFORTS.join(', ')}`)
  const stall = Number(env.SKETCH_STALL_MS ?? DEFAULT_STALL_MS)
  return {
    maxActive,
    host: env.SKETCH_HOST ?? '127.0.0.1',
    stallMs: Number.isFinite(stall) && stall > 0 ? stall : DEFAULT_STALL_MS,
    debugInit: env.SKETCH_DEBUG_INIT === '1',
    fast: env.SKETCH_FAST !== '0',
    baseUrl: required('AGENT_BASE_URL').replace(/\/+$/, ''),
    model: required('AGENT_MODEL'),
    ...(effort ? { effort: effort as Effort } : {}),
    apiKey: env.AGENT_API_KEY || undefined,
    port: port('SKETCH_PORT', 6010),
    previewPort: port('SKETCH_PREVIEW_PORT', 6011),
  }
}

export function readFigmaEnv(env: NodeJS.ProcessEnv = process.env): {
  figmaToken: string | undefined
  figmaApiUrl: string
} {
  return {
    figmaToken: env.FIGMA_TOKEN?.trim() || undefined,
    figmaApiUrl: (env.FIGMA_API_URL?.trim() || 'https://api.figma.com').replace(
      /\/+$/,
      '',
    ),
  }
}
