import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import {
  IconBrandGithubFilled,
  IconLanguage,
  IconMenu2,
  IconMoon,
  IconSun,
  IconTerminal2,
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
  const { brand, nav } = copy[locale]
  const [open, setOpen] = useState(false)
  const fa = locale === 'fa'
  const label = fa ? 'منوی اصلی' : 'Main navigation'
  const close = () => setOpen(false)
  const links = (
    <>
      {/* Section links go to the home page, so they also work from /sketch. */}
      <Link onClick={close} to="/" hash="showcase">
        {nav.showcase}
      </Link>
      <Link onClick={close} to="/" hash="agents">
        {nav.agents}
      </Link>
      <Link onClick={close} to="/" hash="workflow">
        {nav.workflow}
      </Link>
      <Link onClick={close} to="/" hash="packages">
        {nav.packages}
      </Link>
      <Link onClick={close} to="/sketch">
        {nav.sketch}
      </Link>
      <Link onClick={close} to="/docs">
        {nav.docs}
      </Link>
    </>
  )
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:h-18 sm:px-6">
        <Link
          to="/"
          hash="top"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-85"
        >
          <BonyadLogo className="size-7 sm:size-8" />
          <span className="text-xl font-semibold tracking-tight sm:text-2xl">
            {brand}
          </span>
        </Link>
        <nav
          aria-label={label}
          className="hidden items-center gap-6 text-sm text-foreground/75 lg:flex xl:gap-8 [&_a:hover]:text-foreground"
        >
          {links}
        </nav>
        <div className="flex items-center sm:gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleLocale}
            aria-label={fa ? 'EN · Switch to English' : 'تغییر به فارسی'}
          >
            <IconLanguage data-icon="inline-start" />
            <span lang={fa ? 'en' : 'fa'}>{fa ? 'EN' : 'فارسی'}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleTheme}
            aria-label={
              dark
                ? fa
                  ? 'حالت روشن'
                  : 'Switch to light mode'
                : fa
                  ? 'حالت تیره'
                  : 'Switch to dark mode'
            }
          >
            {dark ? <IconSun /> : <IconMoon />}
          </Button>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={nav.github}
            className={buttonVariants({
              variant: 'ghost',
              size: 'icon-sm',
              className: 'max-[23rem]:hidden',
            })}
          >
            <IconBrandGithubFilled className="size-[18px]" />
          </a>
          <Link
            to="/"
            hash="quickstart"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'ms-3 hidden sm:inline-flex',
            })}
          >
            <IconTerminal2 data-icon="inline-start" />
            {nav.quickstart}
          </Link>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="lg:hidden"
                  aria-label={label}
                />
              }
            >
              <IconMenu2 className="size-5" />
            </PopoverTrigger>
            <PopoverContent align="end" aria-label={label} className="w-60 p-2">
              <nav
                aria-label={label}
                className="flex flex-col [&_a]:rounded-sm [&_a]:p-3 [&_a:hover]:bg-muted"
              >
                {links}
                <Link onClick={close} to="/" hash="quickstart">
                  {nav.quickstart}
                </Link>
                <a
                  onClick={close}
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  {nav.github}
                </a>
              </nav>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  )
}
