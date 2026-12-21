import { ThemeToggle } from '@bonyad/ravand/app'
import { Button } from '@bonyad/ui/button'
import { IconLanguage } from '@tabler/icons-react'

import { pick, useDemoLocale } from '../../i18n'
import { CommandPalette } from '../CommandPalette/CommandPalette'
import { RoleSwitcher } from '../RoleSwitcher/RoleSwitcher'

/** Header toolbar rendered by `MainLayout`: command palette, language switch, theme toggle and role switcher. */
export function PanelToolbar() {
  const { locale, toggleLocale } = useDemoLocale()
  const langLabel = pick(locale, {
    fa: 'Switch to English',
    en: 'تغییر زبان به فارسی',
  })

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <CommandPalette />
      <div className="ms-auto flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-9 gap-1.5 px-2.5"
          onClick={toggleLocale}
          title={langLabel}
        >
          <IconLanguage className="size-4" aria-hidden />
          <span className="text-xs font-medium">
            {locale === 'fa' ? 'English' : 'فارسی'}
          </span>
        </Button>
        <ThemeToggle size="icon-sm" className="size-9" />
        <RoleSwitcher />
      </div>
    </div>
  )
}
