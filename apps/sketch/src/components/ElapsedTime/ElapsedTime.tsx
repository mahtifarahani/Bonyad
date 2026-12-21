import { useEffect, useState } from 'react'

import { formatNumber } from '@/lib/intl'

const two = (n: number) => formatNumber(n).padStart(2, formatNumber(0))

/** Time since `startedAt`, or since it mounted when the start is not known yet. */
export function ElapsedTime({ startedAt }: { startedAt?: number }) {
  const [now, setNow] = useState(Date.now)
  const [mountedAt] = useState(Date.now)
  const from = startedAt ?? mountedAt
  useEffect(() => {
    let timer = 0
    const tick = () => {
      setNow(Date.now())
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000))
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [startedAt])
  const seconds = Math.max(0, Math.floor((now - from) / 1000))
  const hours = Math.floor(seconds / 3600)
  return (
    <span
      data-testid="elapsed-time"
      dir="ltr"
      className="inline-block shrink-0"
      style={{ unicodeBidi: 'isolate' }}
    >
      {hours > 0 && `${formatNumber(hours)}:`}
      {two(Math.floor(seconds / 60) % 60)}:{two(seconds % 60)}
    </span>
  )
}
