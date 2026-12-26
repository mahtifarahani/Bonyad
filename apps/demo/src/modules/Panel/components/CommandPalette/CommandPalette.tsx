import { showModal } from '@bonyad/ravand/dialog'
import { CommandPalette as RavandCommandPalette } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { CommandGroup, CommandItem, CommandShortcut } from '@bonyad/ui/command'
import { IconBolt, IconLanguage } from '@tabler/icons-react'

import { CreateOrderDialog } from '@/modules/Orders/components/CreateOrderDialog/CreateOrderDialog'

import { pick, useDemoLocale } from '../../i18n'

/**
 * Ravand's ⌘K / Ctrl+K palette (pages from the menu, the page's shortcuts, the theme), plus the
 * demo's own commands: quick order and the language switch.
 */
export function CommandPalette() {
  const can = useCan()
  const { locale, toggleLocale } = useDemoLocale()

  return (
    <RavandCommandPalette>
      {(run) => (
        <CommandGroup heading={pick(locale, { fa: 'پنل', en: 'Panel' })}>
          {can('orders.write') && (
            <CommandItem
              value="quick-create-order"
              keywords={['Quick Create Order', 'ثبت سریع سفارش', 'جدید']}
              onSelect={() => run(() => void showModal(CreateOrderDialog))}
            >
              <IconBolt aria-hidden />
              <span>
                {pick(locale, {
                  fa: 'ثبت سریع سفارش',
                  en: 'Quick Create Order',
                })}
              </span>
            </CommandItem>
          )}
          <CommandItem
            value="switch-language"
            keywords={[
              'Switch language',
              'locale',
              'English',
              'تغییر زبان',
              'فارسی',
            ]}
            onSelect={() => run(toggleLocale)}
          >
            <IconLanguage aria-hidden />
            <span>
              {pick(locale, {
                fa: 'تغییر زبان به انگلیسی',
                en: 'Switch language to Persian',
              })}
            </span>
            <CommandShortcut>{locale === 'fa' ? 'EN' : 'فا'}</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      )}
    </RavandCommandPalette>
  )
}
