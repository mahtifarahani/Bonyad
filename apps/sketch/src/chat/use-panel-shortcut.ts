import { useHotkey } from '@tanstack/react-hotkeys'

import { useRegisterCommands } from '@/lib/commands'
import { modalOpen, SHORTCUT_GROUP, SHORTCUTS } from '@/lib/shortcuts'
import { tx } from '@/lib/i18n'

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
  useHotkey(
    SHORTCUTS.panel,
    () => {
      if (!modalOpen()) setOpen(!open)
    },
    {
      enabled: Boolean(chatId) && available,
      requireReset: true,
      meta: { name: tx('پیش‌نمایش', 'Preview'), group: SHORTCUT_GROUP },
    },
  )
  useRegisterCommands(
    chatId
      ? [
          {
            id: 'panel',
            group: 'view',
            label: open
              ? tx('پنهان کردن پیش‌نمایش', 'Hide preview')
              : tx('نمایش پیش‌نمایش', 'Show preview'),
            icon: 'panel-end',
            shortcut: SHORTCUTS.panel,
            run: () => setOpen(!open),
          },
        ]
      : [],
  )
}
