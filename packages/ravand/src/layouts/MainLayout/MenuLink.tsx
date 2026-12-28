'use client'

import type { ComponentProps } from 'react'

import { Link } from '@tanstack/react-router'

/**
 * A menu link whose `aria-current` follows `useActivePath`. TanStack's own active state would also
 * mark `/leaves` on `/leaves/requests`.
 */
export function MenuLink({
  active,
  ...props
}: ComponentProps<typeof Link> & { active: boolean }) {
  return (
    <Link
      {...props}
      activeOptions={{ exact: true, includeSearch: false }}
      aria-current={active ? 'page' : undefined}
    />
  )
}
