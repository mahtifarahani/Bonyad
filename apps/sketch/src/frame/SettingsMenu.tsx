import { usePalette } from '@/lib/commands'
import { EFFORT_LABELS, modelLabel } from '@/lib/labels'
import { effectiveDefaults, useModelDefaults } from '@/lib/prefs'
import { SHORTCUTS, shortcutText } from '@/lib/shortcuts'
import { useTheme } from '@/lib/theme'
import { useModels } from '@/lib/use-models'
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { RailButton } from './RailButton'

export function SettingsMenu({ collapsed }: { collapsed: boolean }) {
  const { theme, setTheme } = useTheme()
  const { models, defaultId, status } = useModels()
  const defaults = useModelDefaults()
  const current = effectiveDefaults(models ?? [], defaultId ?? '', defaults)
  const model = models?.find((m) => m.id === current.model)
  const palette = usePalette()
  const trigger = (
    <DropdownMenuTrigger
      data-testid="settings-menu-trigger"
      render={
        <RailButton
          icon="settings"
          aria-label="تنظیمات"
          className="data-popup-open:bg-accent"
        />
      }
    >
      تنظیمات
    </DropdownMenuTrigger>
  )
  return (
    <DropdownMenu>
      <Tooltip disabled={!collapsed}>
        <TooltipTrigger render={trigger} />
        <TooltipContent side="inline-end">تنظیمات</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        data-testid="settings-menu"
        side="top"
        align="start"
        sideOffset={4}
        className="w-[248px] [html[data-modality=keyboard]_&]:animate-none"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>پوسته</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={theme}
            onValueChange={(value) =>
              setTheme(value, {
                instant:
                  document.documentElement.dataset.modality === 'keyboard',
              })
            }
          >
            <DropdownMenuRadioItem value="light" closeOnClick={false}>
              <Icon name="sun" />
              پوستهٔ روشن
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark" closeOnClick={false}>
              <Icon name="moon" />
              پوستهٔ تیره
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>پیش‌فرض‌های مدل</DropdownMenuLabel>
          <p className="px-2 pb-1 text-xs text-muted-foreground">
            برای گفتگوهای تازه در این مرورگر
          </p>
          {status !== 'ready' ? (
            <DropdownMenuItem disabled>
              {status === 'loading'
                ? 'در حال دریافت مدل‌ها…'
                : 'مدل‌ها دریافت نشدند.'}
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="[&>svg:last-child]:ms-0">
                  <Icon name="cpu" />
                  مدل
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
                      <DropdownMenuRadioItem
                        key={m.id}
                        value={m.id}
                        closeOnClick={false}
                      >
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
                    میزان استدلال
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
                        const effort = model.efforts.find((e) => e === value)
                        if (effort) defaults.set({ ...current, effort })
                      }}
                    >
                      {model.efforts.map((effort) => (
                        <DropdownMenuRadioItem
                          key={effort}
                          value={effort}
                          closeOnClick={false}
                        >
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
        <DropdownMenuItem onClick={() => palette.open()}>
          <Icon name="search" />
          جستجو و فرمان‌ها
          <DropdownMenuShortcut>
            {shortcutText(SHORTCUTS.palette)}
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* Required by LICENSE (attribution clause); keep it visible. */}
        <DropdownMenuItem
          onClick={() =>
            window.open('https://47vigen.com', '_blank', 'noopener')
          }
        >
          Based on Sketch by Vigen & Mahdi (47vigen.com)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
