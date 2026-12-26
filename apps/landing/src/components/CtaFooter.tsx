import { useState } from 'react'
import { buttonVariants } from '@bonyad/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import {
  IconArrowRight,
  IconPackage,
  IconSparkles,
  IconTerminal2,
} from '@tabler/icons-react'

import {
  CLAUDE_MCP_PANEL,
  GITHUB_URL,
  NPM_UI_URL,
  PANEL_PACKAGES,
} from '../content/copy'
import { useI18n } from '../i18n/context'
import { SiteLink } from './SiteLink'
import { BidiText } from './BidiText'
import { BonyadLogo } from './BonyadLogo'
import { CopyButton } from './CopyButton'

const commands = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  bun: 'bun add',
} as const

export function CtaFooter() {
  const { copy } = useI18n()
  const { cta, nav, footer, brand, stack } = copy
  const [pm, setPm] = useState<keyof typeof commands>('pnpm')
  const install = `${commands[pm]} ${PANEL_PACKAGES}`

  return (
    <>
      <section id="quickstart" className="install-band">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
          <div>
            <h2 className="section-title">{cta.title}</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
              <BidiText text={cta.subtitle} />
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <SiteLink to="/docs/panel" className={buttonVariants()}>
                {cta.primary}
                <IconArrowRight
                  className="rtl:rotate-180"
                  data-icon="inline-end"
                />
              </SiteLink>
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
                <TabsList className="h-9 p-1" aria-label={cta.packageManager}>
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
              className="my-4 flex items-start justify-between gap-2 rounded-md border bg-background px-3 py-2.5 text-sm"
            >
              <code className="min-w-0 text-xs leading-6 wrap-anywhere">
                {install}
              </code>
              <CopyButton
                key={pm}
                label={cta.copyInstall}
                getText={() => install}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-start gap-1.5">
                <IconSparkles
                  className="mt-0.5 size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  <BidiText text={cta.mcpHint} />
                </span>
              </span>
              <SiteLink
                to="/#packages"
                className="shrink-0 font-medium text-primary hover:underline"
              >
                {cta.mcpLink}
              </SiteLink>
            </div>
            <div
              dir="ltr"
              className="mt-2 mb-4 flex items-start justify-between gap-2 rounded-md border bg-background px-3 py-2.5 text-sm"
            >
              <code className="grid min-w-0 text-xs leading-6 wrap-anywhere">
                {CLAUDE_MCP_PANEL.split('\n').map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </code>
              <CopyButton
                label={stack.copyClaudeCommand}
                getText={() => CLAUDE_MCP_PANEL}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              <BidiText text={cta.footnote} />
            </p>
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
            <span>
              <BidiText text={footer.builtWith} />
            </span>
            <SiteLink className="hover:text-foreground" to="/benchmark">
              {nav.benchmark}
            </SiteLink>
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
