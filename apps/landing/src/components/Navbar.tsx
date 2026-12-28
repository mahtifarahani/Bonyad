import { useState } from 'react'
import { transitionTheme } from '@bonyad/ravand/app'
import { useRouter } from '@tanstack/react-router'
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
import { toLanguage } from '../docs/language'
import { useI18n } from '../i18n/context'
import { LANGUAGES } from '../i18n/languages'
import { SiteLink } from './SiteLink'
import { BonyadLogo } from './BonyadLogo'

export function Navbar() {
  const { code, language, copy, dark, toggleTheme } = useI18n()
  const router = useRouter()
  const { brand, nav } = copy
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const links = (
    <>
      {/* Section links go to the home page, so they also work from other pages. */}
      <SiteLink onClick={close} to="/#showcase">
        {nav.showcase}
      </SiteLink>
      <SiteLink onClick={close} to="/#agents">
        {nav.agents}
      </SiteLink>
      <SiteLink onClick={close} to="/#workflow">
        {nav.workflow}
      </SiteLink>
      <SiteLink onClick={close} to="/#packages">
        {nav.packages}
      </SiteLink>
      <SiteLink onClick={close} to="/sketch">
        {nav.sketch}
      </SiteLink>
      <SiteLink onClick={close} to="/benchmark">
        {nav.benchmark}
      </SiteLink>
      <SiteLink onClick={close} to="/docs">
        {nav.docs}
      </SiteLink>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-18 sm:px-6">
        <SiteLink
          to="/#top"
          className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-85 sm:gap-2.5"
        >
          <BonyadLogo className="size-7 sm:size-8" />
          <span className="text-xl font-semibold tracking-tight sm:text-2xl">
            {brand}
          </span>
        </SiteLink>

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
                onValueChange={(value) => {
                  void router.navigate({
                    href: toLanguage(value, location.pathname),
                    resetScroll: false,
                  })
                }}
              >
                {LANGUAGES.map((item) => (
                  <DropdownMenuRadioItem
                    key={item.code}
                    value={item.code}
                    lang={item.locale}
                    closeOnSelect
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
            onClick={(event) => transitionTheme(toggleTheme, event)}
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

          <SiteLink
            to="/#quickstart"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'ms-2 hidden whitespace-nowrap sm:inline-flex',
            })}
          >
            <IconTerminal2 data-icon="inline-start" />
            {nav.quickstart}
          </SiteLink>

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
                <SiteLink onClick={close} to="/#quickstart">
                  {nav.quickstart}
                </SiteLink>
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
