import type { RunState } from './chat-state'

import { useEffect, useRef, useState } from 'react'

const announcements: Record<RunState, string> = {
  idle: 'کار تمام شد.',
  running: 'کار شروع شد.',
  waiting: 'پرسشی منتظر پاسخ شماست.',
  error: 'کار با خطا تمام شد.',
  reconnecting: 'اتصال قطع شد. در حال اتصال دوباره.',
}

export function RunAnnouncer({
  state,
  chatId,
  cancelled = false,
}: {
  state: RunState
  chatId: string
  cancelled?: boolean
}) {
  const previous = useRef<{ chatId: string; state: RunState } | null>(null)
  const [message, setMessage] = useState({ chatId, text: '' })
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const last = previous.current
      previous.current = { chatId, state }
      // History replay establishes a baseline; only later stable transitions speak.
      if (!last || last.chatId !== chatId || last.state === state) return
      setMessage({
        chatId,
        text:
          state === 'idle' && cancelled
            ? 'کار متوقف شد.'
            : announcements[state],
      })
    }, 500)
    return () => window.clearTimeout(timer)
  }, [state, chatId, cancelled])
  return (
    <output
      aria-live="polite"
      aria-atomic="true"
      data-testid="run-announcer"
      className="sr-only"
    >
      {message.chatId === chatId ? message.text : ''}
    </output>
  )
}
