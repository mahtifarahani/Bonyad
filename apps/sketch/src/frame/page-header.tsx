import type { ReactNode } from 'react'

import { createContext, useContext } from 'react'
import { createPortal } from 'react-dom'

// The shell has one header, as in a Ravand panel's MainLayout. A screen with its own header row
// (the chat's title, state and actions) renders it into the header's page slot instead of
// stacking a second bar under it.

export const PageHeaderSlot = createContext<HTMLElement | null>(null)

export function PageHeader({ children }: { children: ReactNode }) {
  const slot = useContext(PageHeaderSlot)
  return slot ? createPortal(children, slot) : null
}
