import type { ReactNode } from 'react'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

import { readPref, writePref } from '@/lib/prefs'

export const NEW_CHAT_EVENT = 'sketch:new-chat'
type Frame = {
  sidebarOpen: boolean
  sidebarListMounted: boolean
  setSidebarOpen(v: boolean): void
  railForPanel(): void
}
const FrameContext = createContext<Frame | null>(null)
export function FrameProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setOpen] = useState(
    () => readPref('sketch.sidebar') !== 'false',
  )
  const [sidebarListMounted, setListMounted] = useState(sidebarOpen)
  // The list mounts as the sidebar opens and unmounts once it has finished collapsing.
  if (sidebarOpen && !sidebarListMounted) setListMounted(true)
  useEffect(() => {
    if (sidebarOpen) return
    const timer = window.setTimeout(
      () => setListMounted(false),
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--sidebar-collapse-duration',
        ),
      ),
    )
    return () => window.clearTimeout(timer)
  }, [sidebarOpen])
  // A sidebar the user expanded this session is not collapsed again by the side panel.
  const userExpanded = useRef(false)
  const setSidebarOpen = useCallback((v: boolean) => {
    setOpen(v)
    userExpanded.current = v
    writePref('sketch.sidebar', String(v))
  }, [])
  const railForPanel = useCallback(() => {
    if (userExpanded.current) return
    // The system-driven collapse snaps; only the user's own toggle animates the width.
    document.documentElement.dataset.sidebarSnap = ''
    setTimeout(
      () => delete document.documentElement.dataset.sidebarSnap,
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--sidebar-snap-duration',
        ),
      ),
    )
    setOpen(false)
  }, [])
  return (
    <FrameContext
      value={{ sidebarOpen, sidebarListMounted, setSidebarOpen, railForPanel }}
    >
      {children}
    </FrameContext>
  )
}
export function useFrame(): Frame {
  const value = useContext(FrameContext)
  if (!value) throw new Error('useFrame requires FrameProvider')
  return value
}
