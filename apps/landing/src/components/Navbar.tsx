import { Link } from '@tanstack/react-router'
import { Button, buttonVariants } from '@bonyad/ui/button'
import {
  IconBrandGithub,
  IconLanguage,
  IconMoon,
  IconSun,
} from '@tabler/icons-react'

import { copy, GITHUB_URL, type Locale } from '../content/copy'
import { BonyadLogo } from './BonyadLogo'

interface NavbarProps {
  locale: Locale
  onToggleLocale: () => void
  dark: boolean
  onToggleTheme: () => void
}

export function Navbar({
  locale,
  onToggleLocale,
  dark,
  onToggleTheme,
}: NavbarProps) {
  const t = copy[locale]

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-19 max-w-6xl items-center justify-between gap-1 px-3 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-85"
        >
          <BonyadLogo className="size-8" />
          <span className="text-2xl font-semibold tracking-tight">
            {t.brand}
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-sm text-foreground/75 md:flex"
        >
          <a
            href="#showcase"
            className="transition-colors hover:text-foreground"
          >
            {t.nav.showcase}
          </a>
          <a
            href="#workflow"
            className="transition-colors hover:text-foreground"
          >
            {t.nav.workflow}
          </a>
          <a
            href="#packages"
            className="transition-colors hover:text-foreground"
          >
            {t.nav.packages}
          </a>
          <Link to="/docs" className="transition-colors hover:text-foreground">
            {locale === 'fa' ? 'مستندات' : 'Docs'}
          </Link>
        </nav>

        <div className="flex items-center gap-0 sm:gap-2">
          <Link to="/docs" className="text-sm md:hidden">
            {locale === 'fa' ? 'مستندات' : 'Docs'}
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleLocale}
            aria-label={
              locale === 'fa'
                ? 'Switch to English (LTR)'
                : 'تغییر به فارسی (RTL)'
            }
            className="font-medium"
          >
            <IconLanguage data-icon="inline-start" />
            <span>{locale === 'fa' ? 'EN' : 'فا'}</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? (
              <IconSun className="size-4" />
            ) : (
              <IconMoon className="size-4" />
            )}
          </Button>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={t.nav.github}
            className={buttonVariants({
              variant: 'ghost',
              size: 'icon-sm',
              className: 'hidden sm:flex',
            })}
          >
            <IconBrandGithub className="size-4" />
          </a>

          <Link
            to="/docs/start"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'hidden sm:inline-flex',
            })}
          >
            {t.nav.getStarted}
          </Link>
        </div>
      </div>
    </header>
  )
}
