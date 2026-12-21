import type { Effort, ModelsResponse } from '../../shared/protocol'

import { useSyncExternalStore } from 'react'

import { EFFORTS } from '../../shared/protocol'

type ModelDefaults = { model?: string; effort?: Effort }
const KEY = 'sketch.modelDefaults'
const CHANGE = 'sketch:pref-change'

export function readPref(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
export function writePref(key: string, v: string): void {
  try {
    localStorage.setItem(key, v)
  } catch {
    /* Storage may be disabled. */
  }
}
function parseDefaults(raw: string | null): ModelDefaults {
  try {
    const v: unknown = JSON.parse(raw ?? '{}')
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
    const { model, effort } = v as Record<string, unknown>
    return {
      ...(typeof model === 'string' ? { model } : {}),
      ...(EFFORTS.includes(effort as Effort)
        ? { effort: effort as Effort }
        : {}),
    }
  } catch {
    return {}
  }
}
export function writeModelDefaults(v: ModelDefaults): void {
  writePref(KEY, JSON.stringify(v))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE))
}
function subscribe(notify: () => void) {
  window.addEventListener(CHANGE, notify)
  window.addEventListener('storage', notify)
  return () => {
    window.removeEventListener(CHANGE, notify)
    window.removeEventListener('storage', notify)
  }
}
export function useModelDefaults(): ModelDefaults & {
  set(next: ModelDefaults): void
} {
  const raw = useSyncExternalStore(
    subscribe,
    () => readPref(KEY),
    () => null,
  )
  return { ...parseDefaults(raw), set: writeModelDefaults }
}
export function effectiveDefaults(
  models: ModelsResponse['models'],
  defaultId: string,
  d: ModelDefaults,
): { model: string; effort?: Effort } {
  const model =
    models.find((m) => m.id === d.model) ??
    models.find((m) => m.id === defaultId)
  return {
    model: model?.id ?? defaultId,
    effort:
      model && d.effort && model.efforts.includes(d.effort)
        ? d.effort
        : model?.defaultEffort,
  }
}
