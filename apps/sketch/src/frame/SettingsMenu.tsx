import { useRef, useState } from 'react'

import { usePalette } from '@/lib/commands'
import { useConnection } from '@/lib/connection'
import { LOCALE, setLocale, tx } from '@/lib/i18n'
import { EFFORT_LABELS, modelLabel } from '@/lib/labels'
import { effectiveDefaults, useModelDefaults } from '@/lib/prefs'
import { SHORTCUTS } from '@/lib/shortcuts'
import { useModels } from '@/lib/use-models'
import {
  type ThemeTransitionOrigin,
  transitionTheme,
  useTheme,
} from '@bonyad/ravand/app'
import { useFormatForDisplay } from '@tanstack/react-hotkeys'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { Icon } from '@/components/Icon/Icon'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@bonyad/ui/sidebar'

import { ConnectionDialog } from './ConnectionDialog'

export function SettingsMenu() {
  const { resolvedTheme, setTheme } = useTheme()
  const formatForDisplay = useFormatForDisplay()
  const { models, defaultId, status } = useModels()
  const defaults = useModelDefaults()
  const current = effectiveDefaults(models ?? [], defaultId ?? '', defaults)
  const model = models?.find((m) => m.id === current.model)
  const palette = usePalette()
  const connection = useConnection()
  const [connectionOpen, setConnectionOpen] = useState(false)
  const themeOrigin = useRef<ThemeTransitionOrigin>(null)
  const captureElementCenter = (element: Element) => {
    const rect = element.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      themeOrigin.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
  }
  const label = tx('تنظیمات', 'Settings')
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            data-testid="settings-menu-trigger"
            render={
              <SidebarMenuButton
                aria-label={label}
                tooltip={label}
                className="h-10 gap-2.5 rounded-lg px-3 text-sm data-open:bg-sidebar-accent [&_svg]:size-[18px]"
              />
            }
          >
            <Icon name="settings" />
            <span>{label}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            data-testid="settings-menu"
            side="top"
            align="start"
            sideOffset={4}
            className="w-[248px] [html[data-modality=keyboard]_&]:animate-none"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>{tx('زبان', 'Language')}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={LOCALE}
                onValueChange={(value) =>
                  setLocale(value === 'fa' ? 'fa' : 'en')
                }
              >
                <DropdownMenuRadioItem value="en">
                  <Icon name="language" />
                  English
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="fa">
                  <Icon name="language" />
                  فارسی
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{tx('پوسته', 'Theme')}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={resolvedTheme}
                onValueChange={(value) => {
                  if (value === resolvedTheme) return
                  const origin = themeOrigin.current
                  themeOrigin.current = null
                  transitionTheme(() => setTheme(value), origin)
                }}
              >
                <DropdownMenuRadioItem
                  value="light"
                  onPointerDown={(event) => {
                    themeOrigin.current = { x: event.clientX, y: event.clientY }
                  }}
                  onKeyDown={(event) =>
                    captureElementCenter(event.currentTarget)
                  }
                >
                  <Icon name="sun" />
                  {tx('پوستهٔ روشن', 'Light')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="dark"
                  onPointerDown={(event) => {
                    themeOrigin.current = { x: event.clientX, y: event.clientY }
                  }}
                  onKeyDown={(event) =>
                    captureElementCenter(event.currentTarget)
                  }
                >
                  <Icon name="moon" />
                  {tx('پوستهٔ تیره', 'Dark')}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                {tx('پیش‌فرض‌های مدل', 'Model defaults')}
              </DropdownMenuLabel>
              <p className="px-2 pb-1 text-xs text-muted-foreground">
                {tx(
                  'برای گفتگوهای تازه در این مرورگر',
                  'For new chats in this browser',
                )}
              </p>
              {status !== 'ready' ? (
                <DropdownMenuItem disabled>
                  {status === 'loading'
                    ? tx('در حال دریافت مدل‌ها…', 'Loading models…')
                    : tx('مدل‌ها دریافت نشدند.', 'Could not load the models.')}
                </DropdownMenuItem>
              ) : (
                <>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="[&>svg:last-child]:ms-0">
                      <Icon name="cpu" />
                      {tx('مدل', 'Model')}
                      <span className="ms-auto truncate text-sm text-muted-foreground">
                        {model && modelLabel(model)}
                      </span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent
                      side="inline-end"
                      className="w-[220px] [html[data-modality=keyboard]_&]:animate-none"
                    >
                      <DropdownMenuRadioGroup
                        value={current.model}
                        onValueChange={(value) => {
                          const next = models?.find((m) => m.id === value)
                          if (next)
                            defaults.set({
                              model: next.id,
                              effort: next.defaultEffort,
                            })
                        }}
                      >
                        {models?.map((m) => (
                          <DropdownMenuRadioItem key={m.id} value={m.id}>
                            {modelLabel(m)}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  {!!model?.efforts.length && (
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="[&>svg:last-child]:ms-0">
                        <Icon name="gauge" />
                        {tx('میزان استدلال', 'Reasoning effort')}
                        <span className="ms-auto text-sm text-muted-foreground">
                          {current.effort && EFFORT_LABELS[current.effort]}
                        </span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent
                        side="inline-end"
                        className="w-[220px] [html[data-modality=keyboard]_&]:animate-none"
                      >
                        <DropdownMenuRadioGroup
                          value={current.effort ?? ''}
                          onValueChange={(value) => {
                            const effort = model.efforts.find(
                              (e) => e === value,
                            )
                            if (effort) defaults.set({ ...current, effort })
                          }}
                        >
                          {model.efforts.map((effort) => (
                            <DropdownMenuRadioItem key={effort} value={effort}>
                              {EFFORT_LABELS[effort]}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  )}
                </>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setConnectionOpen(true)}>
              <Icon name="key" />
              {tx('اتصال هوش مصنوعی', 'AI connection')}
              <span
                dir="ltr"
                className="ms-auto max-w-24 truncate text-xs text-muted-foreground"
              >
                {connection ? hostOf(connection.baseUrl) : tx('سرور', 'Server')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => palette.open()}>
              <Icon name="search" />
              {tx('جستجو و فرمان‌ها', 'Search and commands')}
              <DropdownMenuShortcut dir="ltr">
                {formatForDisplay(SHORTCUTS.palette)}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {/* Required by LICENSE (attribution clause); keep it visible. The credit names both
              authors, each with their contact on its own line. */}
            <DropdownMenuItem
              dir="ltr"
              className="flex-col items-start gap-0.5 text-start whitespace-normal"
              onSelect={() =>
                window.open('https://47vigen.com', '_blank', 'noopener')
              }
            >
              <span>Based on Sketch by Vigen & Mahdi</span>
              <span className="flex flex-col text-xs text-muted-foreground">
                <span>Vigen · 47vigen.com</span>
                <span>Mahdi · mahtifarahani@gmail.com</span>
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ConnectionDialog
          open={connectionOpen}
          onOpenChange={setConnectionOpen}
        />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function hostOf(url: string) {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}
