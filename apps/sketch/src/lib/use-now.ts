import { useEffect, useState } from 'react'

/** The current time, read once on mount and refreshed every `every` ms (for "today" / "yesterday" groups). */
export function useNow(every = 60_000): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), every)
    return () => window.clearInterval(timer)
  }, [every])
  return now
}
