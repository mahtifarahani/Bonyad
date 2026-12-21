import type { ReactNode } from 'react'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import { useFrame } from '@/frame/frame'

import { usePanelShortcut } from './use-panel-shortcut'

type PanelTab = 'preview' | 'activity' | 'versions'
const closedByUser = new Set<string>()

export function panelOpen(
  chatId: string | null,
  available: boolean,
  closed: ReadonlySet<string>,
): boolean {
  return chatId !== null && available && !closed.has(chatId)
}

type SidePanelState = {
  available: boolean
  open: boolean
  instant: boolean
  setOpen(open: boolean, o?: { instant?: boolean }): void
  tab: PanelTab
  setTab(t: PanelTab): void
  show(t: PanelTab, o?: { instant?: boolean }): void
  canSelect: boolean
  setCanSelect(v: boolean): void
}
const SidePanelContext = createContext<SidePanelState | null>(null)

export function SidePanelProvider({
  chatId,
  available,
  children,
}: {
  chatId: string | null
  available: boolean
  children: ReactNode
}) {
  const [, redraw] = useState(0)
  const [instant, setInstant] = useState(false)
  const [tab, setTab] = useState<PanelTab>('preview')
  const [canSelect, setCanSelect] = useState(false)
  const { railForPanel } = useFrame()
  const open = panelOpen(chatId, available, closedByUser)
  const setOpen = useCallback(
    (value: boolean, o?: { instant?: boolean }) => {
      if (chatId !== null) {
        if (value) closedByUser.delete(chatId)
        else closedByUser.add(chatId)
      }
      setInstant(o?.instant ?? false)
      redraw((n) => n + 1)
    },
    [chatId],
  )
  usePanelShortcut({ chatId, available, open, setOpen })
  useEffect(() => {
    if (open && window.matchMedia('(max-width: 1599px)').matches) railForPanel()
  }, [open, railForPanel])
  return (
    <SidePanelContext
      value={{
        available,
        open,
        instant,
        setOpen,
        tab,
        setTab,
        show: (t, o) => {
          setTab(t)
          setOpen(true, o)
        },
        canSelect,
        setCanSelect,
      }}
    >
      {children}
    </SidePanelContext>
  )
}

export function useSidePanel(): SidePanelState {
  const value = useContext(SidePanelContext)
  if (!value) throw new Error('useSidePanel requires SidePanelProvider')
  return value
}
