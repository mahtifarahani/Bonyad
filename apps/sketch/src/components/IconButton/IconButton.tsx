import type { IconName } from '@/components/Icon/Icon'
import type { ShellHotkey } from '@/lib/shortcuts'
import type { ComponentProps } from 'react'

import { cn } from 'tailwind-variants'
import { HotkeyKbd } from '@bonyad/ravand/app'
import { Button } from '@bonyad/ui/button'
import { Icon } from '@/components/Icon/Icon'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

export type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  'children' | 'variant' | 'size'
> & {
  size?: 'sm' | 'md'
  icon: IconName
  label: string
  shortcut?: ShellHotkey
  pressed?: boolean
  variant?: 'ghost' | 'outline'
  tooltip?: boolean
  tooltipSide?: ComponentProps<typeof TooltipContent>['side']
  iconSize?: 16 | 18
}

export function IconButton({
  icon,
  label,
  shortcut,
  pressed,
  variant = 'ghost',
  tooltip = true,
  tooltipSide,
  iconSize = 16,
  size = 'md',
  className,
  ...props
}: IconButtonProps) {
  const button = (
    <Button
      {...props}
      variant={variant}
      aria-label={label}
      aria-pressed={pressed}
      size={size === 'sm' ? 'icon-sm' : 'icon'}
      className={cn(pressed && 'text-foreground', className)}
    >
      <Icon name={icon} size={iconSize} />
    </Button>
  )
  return tooltip ? (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side={tooltipSide}>
        {label}
        {shortcut && <HotkeyKbd hotkey={shortcut} />}
      </TooltipContent>
    </Tooltip>
  ) : (
    button
  )
}
