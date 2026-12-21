import type { ChatEvent } from '../../shared/protocol.ts'
import type { ChatState } from './chat-state'

import { useEffect, useMemo, useState } from 'react'

import { api } from '@/lib/api'

import { applyChatEvent, initialChatState } from './chat-state'

const FLUSH_MS = 100
const initial = (id: string | null) => ({
  id,
  ...initialChatState(),
  connected: false,
  opened: false,
  /** When the latest batch of events arrived (performance.now()), for telling replay from live. */
  receivedAt: 0,
})
export function useChatEvents(id: string | null) {
  const [state, setState] = useState(() => initial(id))
  // The effect resets state after the render that changed `id`; until then, never hand the
  // previous chat's events to consumers (they would adopt its event cursor).
  const fresh = useMemo(() => initial(id), [id])
  // A new chat starts from a clean state.
  if (state.id !== id) setState(initial(id))
  useEffect(() => {
    if (!id) return
    const source = new EventSource(api.url.events(id))
    source.onopen = () =>
      setState((prev) => ({ ...prev, connected: true, opened: true }))
    source.onerror = () => setState((prev) => ({ ...prev, connected: false }))
    // A replay is thousands of events. Applying them in one state update per interval keeps it to a
    // handful of renders; the first event of a quiet period still flushes at once.
    let queue: ChatEvent[] = []
    let timer = 0
    let last = 0
    const flush = () => {
      timer = 0
      last = performance.now()
      const batch = queue
      queue = []
      setState((prev) => {
        let chat: ChatState = prev
        for (const e of batch) chat = applyChatEvent(chat, e)
        return chat === prev ? prev : { ...prev, ...chat, receivedAt: last }
      })
    }
    source.addEventListener('chat', (event) => {
      queue.push(JSON.parse((event as MessageEvent).data) as ChatEvent)
      if (!timer)
        timer = window.setTimeout(
          flush,
          Math.max(0, FLUSH_MS - (performance.now() - last)),
        )
    })
    return () => {
      source.close()
      clearTimeout(timer)
    }
  }, [id])
  return state.id === id ? state : fresh
}
