import type { Effort } from '../../shared/protocol.ts'
import type { SketchEnv } from '../env.ts'

import { modelLabel } from '../../shared/model-label.ts'
import { EFFORTS } from '../../shared/protocol.ts'

export interface ModelInfo {
  id: string
  label?: string
  vision: boolean
  contextWindow: number
  maxOutputTokens: number
  efforts: Effort[]
  defaultEffort?: Effort
}

export function hasVision(
  models: readonly { id: string; vision: boolean }[],
  id: string,
): boolean {
  return models.find((m) => m.id === id)?.vision ?? false
}

const EFFORT_PREFIXES: [string, Effort][] = [
  ['gpt-6', 'medium'],
  ['claude-', 'high'],
]

function effortsOf(
  id: string,
  entry: Record<string, unknown> = {},
): Pick<ModelInfo, 'efforts' | 'defaultEffort'> {
  const name = id.slice(id.lastIndexOf('/') + 1)
  const fallback = EFFORT_PREFIXES.find(([prefix]) =>
    name.startsWith(prefix),
  )?.[1]
  const reported = [
    entry.supported_reasoning_efforts,
    record(entry.reasoning).efforts,
  ].find(Array.isArray) as unknown[] | undefined
  if (reported) {
    const efforts = EFFORTS.filter((e) => reported.includes(e))
    const preferred =
      fallback && efforts.includes(fallback) ? fallback : undefined
    return efforts.length
      ? {
          efforts,
          defaultEffort:
            preferred ?? (efforts.includes('medium') ? 'medium' : efforts[0]),
        }
      : { efforts: [] }
  }
  return fallback
    ? { efforts: [...EFFORTS], defaultEffort: fallback }
    : { efforts: [] }
}
export const DEFAULT_CONTEXT_WINDOW = 128_000
export const DEFAULT_MAX_OUTPUT = 16_384

// Provider documentation, 2026-11; Haiku vision not documented.
const FAMILY_LIMITS: [
  prefix: string,
  limits: { maxOutputTokens?: number; vision?: boolean },
][] = [
  ['claude-opus-', { maxOutputTokens: 64_000, vision: true }],
  ['claude-sonnet-', { maxOutputTokens: 64_000, vision: true }],
  ['claude-haiku-', { maxOutputTokens: 64_000 }],
]

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : {}
}

function limit(value: unknown, fallback: number, minimum = 1): number {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= minimum
    ? value
    : fallback
}

function describe(
  id: string,
  entry: Record<string, unknown>,
  isDefault: boolean,
): Omit<ModelInfo, 'id'> {
  const name = id.slice(id.lastIndexOf('/') + 1)
  const family = FAMILY_LIMITS.find(([prefix]) => name.startsWith(prefix))?.[1]
  const label = [entry.display_name, entry.name]
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.trim())
    .find((value) => value && value !== id && !value.includes('/'))
  const modalities = record(entry.architecture).input_modalities
  const vision = [
    entry.supports_vision,
    record(entry.capabilities).vision,
    Array.isArray(modalities) ? modalities.includes('image') : undefined,
  ].find((value) => typeof value === 'boolean')
  const contextWindow = limit(
    entry.context_length,
    limit(entry.context_window, DEFAULT_CONTEXT_WINDOW, 2),
    2,
  )
  return {
    label: label ? label.slice(0, 40) : modelLabel(id),
    contextWindow,
    maxOutputTokens: Math.min(
      limit(
        entry.max_output_tokens,
        limit(
          entry.max_completion_tokens,
          family?.maxOutputTokens ?? DEFAULT_MAX_OUTPUT,
        ),
      ),
      contextWindow - 1,
    ),
    vision:
      typeof vision === 'boolean' ? vision : (family?.vision ?? isDefault),
    ...effortsOf(id, entry),
  }
}

export async function fetchModels(
  env: SketchEnv,
  fetchImpl: typeof fetch = fetch,
  // strict: a person's own endpoint. Its catalog is the list, and a failure is theirs to see.
  { strict = false }: { strict?: boolean } = {},
): Promise<{
  list: ModelInfo[]
}> {
  const map: Record<string, Omit<ModelInfo, 'id'>> = Object.create(null)
  if (!strict) map[env.model] = describe(env.model, {}, true)
  try {
    const response = await fetchImpl(`${env.baseUrl}/models`, {
      headers: env.apiKey ? { Authorization: `Bearer ${env.apiKey}` } : {},
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) throw new Error('Model discovery failed')
    const data: unknown = record(await response.json()).data
    if (!Array.isArray(data)) throw new Error('Invalid model catalog')
    for (const item of data) {
      const entry = record(item)
      const id = entry.id
      if (typeof id !== 'string' || !id.trim()) continue
      if (!(id in map) && Object.keys(map).length >= 256) continue
      map[id] = describe(id, entry, id === env.model)
    }
  } catch (error) {
    if (strict) throw error
    console.warn('Model discovery failed; using AGENT_MODEL.')
  }
  if (strict && !Object.keys(map).length) throw new Error('No models')
  const { effort } = env
  return {
    list: Object.entries(map).map(([id, model]) => ({
      id,
      ...model,
      // AGENT_EFFORT overrides the family default where the model offers it.
      ...(effort && model.efforts.includes(effort)
        ? { defaultEffort: effort }
        : {}),
    })),
  }
}
