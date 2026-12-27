import { useEffect, useState } from 'react'

import { ThemeToggle } from '@bonyad/ravand/app'
import { Button } from '@bonyad/ui/button'
import { IconLanguage } from '@tabler/icons-react'
import { useRouter } from '@tanstack/react-router'

import { NotificationsButton } from '@/modules/Notifications/components/NotificationsButton'

import { pick, useDemoLocale } from '../../i18n'
import { CommandPalette } from '../CommandPalette/CommandPalette'
import { DemoGuide } from '../DemoGuide'
import { RoleSwitcher } from '../RoleSwitcher/RoleSwitcher'
import type { ToolbarSheet } from './types'

/** Header toolbar rendered by `MainLayout`: command palette, demo guide, notifications, language, theme and account. */
export function PanelToolbar() {
  const router = useRouter()
  useEffect(() => {
    if (localStorage.getItem('bonyad-demo-agent') !== 'on') return
    void import('@/modules/Assistant/panelAgent').then(({ startPanelAgent }) =>
      startPanelAgent(router),
    )
  }, [router])
  const { locale, toggleLocale } = useDemoLocale()
  const [sheet, setSheet] = useState<ToolbarSheet | null>(null)
  const sheetProps = (name: ToolbarSheet) => ({
    open: sheet === name,
    onOpenChange: (open: boolean) => setSheet(open ? name : null),
  })
  const langLabel = pick(locale, {
    fa: 'Switch to English',
    en: 'تغییر زبان به فارسی',
  })

  return (
    <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:justify-between sm:gap-2">
      <CommandPalette />
      <div className="flex items-center gap-1">
        {/* On a phone the account menu has all of these. */}
        <DemoGuide {...sheetProps('guide')} />
        <NotificationsButton {...sheetProps('notifications')} />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-1.5 px-2.5 max-md:hidden"
          onClick={toggleLocale}
          title={langLabel}
          aria-label={langLabel}
        >
          <IconLanguage className="size-4 shrink-0" aria-hidden />
          <span className="text-xs font-medium">
            {locale === 'fa' ? 'English' : 'فارسی'}
          </span>
        </Button>
        <ThemeToggle size="icon-sm" className="size-9 max-md:hidden" />
        <RoleSwitcher onOpenSheet={setSheet} />
      </div>
    </div>
  )
}
