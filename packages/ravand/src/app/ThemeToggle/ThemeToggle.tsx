'use client'

import type { ComponentProps } from 'react'

import { Button } from '@bonyad/ui/button'
import { IconMoon, IconSun } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../useRavandStrings/useRavandStrings'
import { transitionTheme, useTheme } from '../useTheme/useTheme'

export type ThemeToggleProps = Omit<
  ComponentProps<typeof Button>,
  'onClick' | 'children'
>

/**
 * An icon button that switches the panel between light and dark (shadcn `Button`, Tabler
 * `IconMoon` / `IconSun`), named «رفتن به حالت تیره» / "Switch to dark mode" for screen readers.
 * Needs `RavandProvider`'s theme (on by default). Other props go to the `Button`.
 *
 * @example
 * <MainLayout brand={<Logo />} toolbar={<ThemeToggle className="ms-auto" />} />
 */
export function ThemeToggle({
  variant = 'ghost',
  size = 'icon',
  ...props
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const t = useRavandStrings()
  const isDark = resolvedTheme === 'dark'
  const label = isDark ? t.switchToLight : t.switchToDark
  const { className } = props
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      aria-label={label}
      title={label}
      {...props}
      className={
        typeof className === 'function'
          ? (state) => cn(className(state), 'max-md:size-10')
          : cn(className, 'max-md:size-10')
      }
      onClick={(event) =>
        transitionTheme(() => setTheme(isDark ? 'light' : 'dark'), event)
      }
    >
      <span className="relative inline-flex size-4 items-center justify-center">
        <IconSun
          aria-hidden
          className={cn(
            'size-4 transition-[opacity,scale,rotate] duration-200 motion-reduce:transition-opacity',
            isDark
              ? 'scale-100 rotate-0 opacity-100'
              : 'scale-75 rotate-45 opacity-0 motion-reduce:scale-100 motion-reduce:rotate-0',
          )}
        />
        <IconMoon
          aria-hidden
          className={cn(
            'absolute inset-0 size-4 transition-[opacity,scale,rotate] duration-200 motion-reduce:transition-opacity',
            isDark
              ? 'scale-75 -rotate-45 opacity-0 motion-reduce:scale-100 motion-reduce:rotate-0'
              : 'scale-100 rotate-0 opacity-100',
          )}
        />
      </span>
    </Button>
  )
}
