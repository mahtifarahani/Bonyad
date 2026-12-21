import type { RunState } from './chat-state'

import { useEffect, useRef, useState } from 'react'
import { tx } from '@/lib/i18n'

const announcements: Record<RunState, string> = {
  idle: tx('کار تمام شد.', 'The work is done.'),
  running: tx('کار شروع شد.', 'The work started.'),
  waiting: tx(
    'پرسشی منتظر پاسخ شماست.',
    'A question is waiting for your answer.',
  ),
  error: tx('کار با خطا تمام شد.', 'The work ended with an error.'),
  reconnecting: tx(
    'اتصال قطع شد. در حال اتصال دوباره.',
    'Disconnected. Reconnecting.',
  ),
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
            ? tx('کار متوقف شد.', 'The work stopped.')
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
