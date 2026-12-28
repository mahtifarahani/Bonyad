import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { expect, it } from 'vitest'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'

/** Overlays that let a press outside through to the dialog below them. */
const OVERLAYS: Record<string, ReactNode> = {
  'hover card': (
    <HoverCard defaultOpen>
      <HoverCardTrigger>trigger</HoverCardTrigger>
      <HoverCardContent data-testid="popup">popup</HoverCardContent>
    </HoverCard>
  ),
  'menu that is not modal': (
    <DropdownMenu defaultOpen modal={false}>
      <DropdownMenuTrigger>trigger</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="popup">
        <DropdownMenuItem>popup</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
}

const pressOutside = () =>
  act(async () => {
    const at = { clientX: 1, clientY: 1, button: 0, pointerType: 'mouse' }
    fireEvent.pointerDown(document.body, at)
    fireEvent.mouseDown(document.body, at)
    fireEvent.pointerUp(document.body, at)
    fireEvent.mouseUp(document.body, at)
    fireEvent.click(document.body, at)
    await new Promise((done) => setTimeout(done, 20))
  })

for (const [name, overlay] of Object.entries(OVERLAYS))
  it(`closes a ${name}, and then its dialog, with a press each`, async () => {
    const dialogWith = (children: ReactNode) => (
      <Dialog defaultOpen>
        <DialogContent data-testid="dialog">
          <DialogTitle>title</DialogTitle>
          {children}
        </DialogContent>
      </Dialog>
    )
    const { rerender } = render(dialogWith(null))
    // First the dialog takes the focus, which would close a hover card.
    await waitFor(() =>
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(
        true,
      ),
    )
    rerender(dialogWith(overlay))
    const isOpen = (element: HTMLElement | null) =>
      element?.hasAttribute('data-open') ?? false
    const popup = () => isOpen(screen.queryByTestId('popup'))
    const dialog = () => isOpen(screen.queryByTestId('dialog'))
    await waitFor(() => expect(popup()).toBe(true))
    await pressOutside()
    expect(popup()).toBe(false)
    expect(dialog()).toBe(true)
    await pressOutside()
    expect(dialog()).toBe(false)
  })
