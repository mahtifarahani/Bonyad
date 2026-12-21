import { useEffect } from 'react'

import { useRegisterCommands } from '@/lib/commands'
import { matches, SHORTCUTS } from '@/lib/shortcuts'

export function usePanelShortcut({
  chatId,
  available,
  open,
  setOpen,
}: {
  chatId: string | null
  available: boolean
  open: boolean
  setOpen(open: boolean): void
}) {
  useEffect(() => {
    if (!chatId) return
    const onKey = (event: KeyboardEvent) => {
      if (!matches(event, SHORTCUTS.panel) || !available) return
      const dialogOpen = [
        ...document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
      ].some(
        (dialog) =>
          dialog.getAttribute('aria-modal') !== 'false' &&
          dialog.getClientRects().length > 0,
      )
      if (dialogOpen) return
      event.preventDefault()
      setOpen(!open)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [chatId, available, open, setOpen])
  useRegisterCommands(
    chatId
      ? [
          {
            id: 'panel',
            group: 'view',
            label: open ? 'پنهان کردن پیش‌نمایش' : 'نمایش پیش‌نمایش',
            icon: 'panel-end',
            shortcut: SHORTCUTS.panel,
            run: () => setOpen(!open),
          },
        ]
      : [],
  )
}
