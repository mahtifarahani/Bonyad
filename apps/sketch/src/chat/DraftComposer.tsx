import type { ComponentProps } from 'react'

import { useSyncExternalStore } from 'react'

import { Composer } from './Composer'

export function createDraft() {
  let value = ''
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: string | ((current: string) => string)) {
      const resolved = typeof next === 'function' ? next(value) : next
      if (resolved === value) return
      value = resolved
      listeners.forEach((listener) => listener())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

export function DraftComposer({
  store,
  ...props
}: { store: ReturnType<typeof createDraft> } & Omit<
  ComponentProps<typeof Composer>,
  'value' | 'onValueChange'
>) {
  const value = useSyncExternalStore(store.subscribe, store.get)
  return <Composer {...props} value={value} onValueChange={store.set} />
}
