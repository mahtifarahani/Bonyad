import { useEffect, useRef, useState } from 'react'

import { api } from '@/lib/api'
import { tx } from '@/lib/i18n'

type Mode = 'compare' | 'view'

export function useBeforeSlot(
  chatId: string | null,
  {
    running,
    turnStart,
    restored,
  }: { running: boolean; turnStart: number; restored: number },
) {
  const [shown, setShown] = useState<{ turn: number; mode: Mode } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [compareTurn, setCompareTurn] = useState<number>()
  const beforeRequest = useRef(0)

  // A new chat, run or restore clears the before view.
  const key = `${chatId}:${running}:${turnStart}:${restored}`
  const [shownFor, setShownFor] = useState(key)
  if (shownFor !== key) {
    setShownFor(key)
    setShown(null)
    setBusy(false)
    setError('')
    setCompareTurn(undefined)
  }
  useEffect(() => {
    beforeRequest.current++
  }, [key])

  async function request(mode: Mode | null, turn?: number) {
    if (!chatId || running) return
    const version = ++beforeRequest.current
    setBusy(true)
    setError('')
    try {
      const result = await api.before(chatId, mode !== null, turn)
      if (version === beforeRequest.current)
        setShown(
          mode === null || result.turn === null
            ? null
            : { turn: result.turn, mode },
        )
    } catch {
      if (version === beforeRequest.current)
        setError(
          mode === 'view'
            ? tx(
                'نمایش این نسخه انجام نشد. دوباره تلاش کنید.',
                'Could not show this version. Try again.',
              )
            : tx(
                'نمایش نسخهٔ قبل انجام نشد. دوباره تلاش کنید.',
                'Could not show the previous version. Try again.',
              ),
        )
    } finally {
      if (version === beforeRequest.current) setBusy(false)
    }
  }

  function show(
    mode: Mode,
    turn = mode === 'compare' ? compareTurn : undefined,
  ) {
    if (chatId && !running && mode === 'compare' && turn !== undefined)
      setCompareTurn(turn)
    return request(mode, turn)
  }

  function hide() {
    return request(null)
  }

  return { shown, busy, error, show, hide }
}
