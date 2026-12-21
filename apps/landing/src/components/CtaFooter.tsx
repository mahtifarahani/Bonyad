import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { buttonVariants } from '@bonyad/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { IconArrowRight, IconPackage, IconTerminal2 } from '@tabler/icons-react'

import { copy, GITHUB_URL, NPM_UI_URL, type Locale } from '../content/copy'
import { BonyadLogo } from './BonyadLogo'
import { CopyButton } from './CopyButton'

const commands = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  bun: 'bun add',
} as const

export function CtaFooter({ locale }: { locale: Locale }) {
  const { cta, nav, footer, brand } = copy[locale]
  const [pm, setPm] = useState<keyof typeof commands>('pnpm')
  const install =
    commands[pm] + ' @bonyad/ui @bonyad/ravand @tabler/icons-react'
  return (
    <>
      <section id="quickstart" className="install-band">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
          <div>
            <h2 className="section-title">{cta.title}</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
              {cta.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/docs/panel" className={buttonVariants()}>
                {cta.primary}
                <IconArrowRight
                  className="rtl:rotate-180"
                  data-icon="inline-end"
                />
              </Link>
              <a
                href={NPM_UI_URL}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline' })}
              >
                <IconPackage data-icon="inline-start" />
                {cta.secondary}
              </a>
            </div>
          </div>
          <div className="min-w-0 rounded-xl border bg-card p-4 shadow-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold">
                <IconTerminal2 className="size-5 text-primary" />
                {cta.cardTitle}
              </h3>
              <Tabs
                value={pm}
                onValueChange={(value) => setPm(value as keyof typeof commands)}
              >
                <TabsList
                  className="h-9 p-1"
                  aria-label={
                    locale === 'fa' ? 'مدیریت بسته' : 'Package manager'
                  }
                >
                  {Object.keys(commands).map((name) => (
                    <TabsTrigger
                      key={name}
                      value={name}
                      className="px-3 text-xs"
                    >
                      {name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
            <div
              dir="ltr"
              className="my-4 flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-sm"
            >
              <code className="min-w-0 text-xs leading-6 wrap-anywhere">
                {install}
              </code>
              <CopyButton
                key={pm}
                locale={locale}
                label={
                  locale === 'fa' ? 'کپی دستور نصب' : 'Copy install command'
                }
                getText={() => install}
              />
            </div>
            <p className="text-xs text-muted-foreground">{cta.footnote}</p>
          </div>
        </div>
      </section>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-4 py-8 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2 text-lg font-semibold"
          >
            <BonyadLogo className="size-6" />
            {brand}
          </a>
          <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
            <span>{footer.builtWith}</span>
            <a
              className="hover:text-foreground"
              href={GITHUB_URL + '/blob/main/LICENSE'}
            >
              {footer.license}
            </a>
            <a className="hover:text-foreground" href={GITHUB_URL}>
              {nav.github}
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
