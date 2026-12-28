'use client'

import type { MenuOpenChangeReason } from '@ui-sdk/react/menu'
import type { ReactNode } from 'react'

/** DX has no phone rule: every overlay is the same popup at every width. */
export function usePhoneDrawer() {
  return false
}

export function PhoneDrawerGrip(): ReactNode {
  return null
}

/** Puts the grip before a part's `children`, which may be a function of its state. */
export function withPhoneDrawerGrip<State>(
  children: ReactNode | ((state: State) => ReactNode),
) {
  const grip = <PhoneDrawerGrip />
  if (typeof children !== 'function')
    return (
      <>
        {grip}
        {children}
      </>
    )
  return (state: State) => (
    <>
      {grip}
      {children(state)}
    </>
  )
}

type SubmenuChange = { reason: MenuOpenChangeReason; cancel: () => void }

/** A submenu's drawer opens on a tap, never because the pointer passed over its row. */
export function useSubmenuPress<Details extends SubmenuChange>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  const phone = usePhoneDrawer()
  return (open: boolean, details: Details) => {
    if (phone && details.reason === 'trigger-hover') details.cancel()
    else onOpenChange?.(open, details)
  }
}

