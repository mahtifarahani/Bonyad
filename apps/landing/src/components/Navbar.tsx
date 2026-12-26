import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button, buttonVariants } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import {
  IconBrandGithubFilled,
  IconChevronDown,
  IconLanguage,
  IconMenu2,
  IconMoon,
  IconSun,
  IconTerminal2,
} from '@tabler/icons-react'

import { GITHUB_URL } from '../content/copy'
import { useI18n } from '../i18n/context'
import { LANGUAGES, type LanguageCode } from '../i18n/languages'
import { DocsLink } from './DocsLink'
import { BonyadLogo } from './BonyadLogo'

export function Navbar() {
  const { code, language, copy, setLanguage, dark, toggleTheme } = useI18n()
  const { brand, nav } = copy
  const [open, setOpen] = useState(false)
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
      <DocsLink onClick={close} to="/docs">
        {nav.docs}
      </DocsLink>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-18 sm:px-6">
        <Link
          to="/"
          hash="top"
          className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-85 sm:gap-2.5"
        >
          <BonyadLogo className="size-7 sm:size-8" />
          <span className="text-xl font-semibold tracking-tight sm:text-2xl">
            {brand}
          </span>
        </Link>

        <nav
          aria-label={nav.mainLabel}
          className="hidden items-center gap-4 text-sm whitespace-nowrap text-foreground/75 lg:flex xl:gap-6 [&_a:hover]:text-foreground"
        >
          {links}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={nav.languageLabel}
                  className="gap-1.5 px-2 sm:px-2.5"
                />
              }
            >
              <IconLanguage data-icon="inline-start" />
              <span lang={language.locale} className="whitespace-nowrap">
                {language.nativeName}
              </span>
              <IconChevronDown
                className="size-3.5 opacity-60"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuRadioGroup
                value={code}
                onValueChange={(value) => setLanguage(value as LanguageCode)}
              >
                {LANGUAGES.map((item) => (
                  <DropdownMenuRadioItem
                    key={item.code}
                    value={item.code}
                    lang={item.locale}
                    closeOnClick
                  >
                    {item.nativeName}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={dark ? nav.lightMode : nav.darkMode}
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
              className: 'max-[25rem]:hidden',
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
              className: 'ms-2 hidden whitespace-nowrap sm:inline-flex',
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
                  aria-label={nav.mainLabel}
                />
              }
            >
              <IconMenu2 className="size-5" />
            </PopoverTrigger>
            <PopoverContent
              align="end"
              aria-label={nav.mainLabel}
              className="w-60 p-2"
            >
              <nav
                aria-label={nav.mainLabel}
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
