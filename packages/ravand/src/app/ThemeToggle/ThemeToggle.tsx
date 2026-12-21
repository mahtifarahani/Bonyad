import type { ComponentProps } from 'react'

import { Button } from '@bonyad/ui/button'
import { IconMoon, IconSun } from '@tabler/icons-react'

import { useRavandStrings } from '../useRavandStrings/useRavandStrings'
import { useTheme } from '../useTheme/useTheme'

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
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      aria-label={label}
      title={label}
      {...props}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <IconSun aria-hidden /> : <IconMoon aria-hidden />}
    </Button>
  )
}
