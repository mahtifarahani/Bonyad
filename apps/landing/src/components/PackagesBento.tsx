import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Badge } from '@bonyad/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import {
  IconArrowRight,
  IconArrowUpRight,
  IconArrowsLeftRight,
  IconPackage,
  IconSparkles,
  IconTerminal2,
} from '@tabler/icons-react'

import {
  APP_PACKAGES,
  CLAUDE_MCP_APP,
  CLAUDE_MCP_PANEL,
  CLI_INSTALL_COMMAND,
  MCP_JSON_APP,
  MCP_JSON_PANEL,
  PACKAGE_HREFS,
  PANEL_PACKAGES,
} from '../content/copy'
import { useI18n } from '../i18n/context'
import type { PackageName } from '../i18n/types'
import { trackPointer } from '../pointer'
import { BidiText } from './BidiText'
import { CopyButton } from './CopyButton'
import { Foundation } from './Foundation'

type PathKey = 'app' | 'panel'

const PAIRS: readonly {
  key: 'ui' | 'panel'
  runtime: PackageName
  mcp: PackageName
}[] = [
  { key: 'ui', runtime: '@bonyad/ui', mcp: '@bonyad/ui-mcp' },
  { key: 'panel', runtime: '@bonyad/ravand', mcp: '@bonyad/ravand-mcp' },
]

export function PackagesBento() {
  const { copy } = useI18n()
  const { nav, stack } = copy
  const [path, setPath] = useState<PathKey>('panel')

  const isPanel = path === 'panel'
  const appCommand = `pnpm add ${isPanel ? PANEL_PACKAGES : APP_PACKAGES}`
  const claudeCommand = isPanel ? CLAUDE_MCP_PANEL : CLAUDE_MCP_APP
  const mcpJson = isPanel ? MCP_JSON_PANEL : MCP_JSON_APP

  return (
    <section id="packages" className="border-b py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="kicker mb-4">{nav.packages}</p>
            <h2 className="section-title">{stack.title}</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
              <BidiText text={stack.subtitle} />
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {stack.versionNote}
            </p>
            <Link
              to="/docs/adoption"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              {stack.rolloutLink}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
          <div
            className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-md"
            onPointerMove={trackPointer}
          >
            <Foundation />
          </div>
        </div>

        {/* Interactive path chooser: "A site or app" vs "An admin panel" (default) */}
        <div className="mt-10 rounded-2xl border bg-card/60 p-4 sm:p-6">
          <Tabs
            value={path}
            onValueChange={(value) => setPath(value as PathKey)}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList aria-label={stack.chooserLabel} className="h-auto p-1">
                <TabsTrigger value="app" className="px-3 py-1.5 text-sm">
                  {stack.paths.app.label}
                </TabsTrigger>
                <TabsTrigger value="panel" className="px-3 py-1.5 text-sm">
                  {stack.paths.panel.label}
                </TabsTrigger>
              </TabsList>
              <p className="text-sm text-muted-foreground">
                <BidiText text={stack.paths[path].summary} />
              </p>
            </div>

            <TabsContent value={path} className="mt-5">
              <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                {/* Group 1: In your app */}
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs sm:p-5">
                  <div className="flex items-center gap-2">
                    <IconPackage
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold">
                      {stack.groups.inApp}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <BidiText text={stack.paths[path].appNote} />
                  </p>
                  <div
                    dir="ltr"
                    className="flex items-start justify-between gap-2 rounded-lg border bg-muted/50 p-3 text-xs"
                  >
                    <pre className="min-w-0 flex-1 font-mono leading-relaxed whitespace-pre-wrap wrap-anywhere text-foreground">
                      <code>{appCommand}</code>
                    </pre>
                    <CopyButton
                      key={path + '-app'}
                      label={stack.copyAppCommand}
                      getText={() => appCommand}
                    />
                  </div>
                  {isPanel && (
                    <div className="mt-1 space-y-2 border-t pt-3">
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        <BidiText text={stack.paths.panel.cliLabel} />
                      </p>
                      <div
                        dir="ltr"
                        className="flex items-center justify-between gap-2 rounded-lg border bg-muted/50 px-3 py-2 text-xs"
                      >
                        <code className="min-w-0 flex-1 font-mono leading-relaxed wrap-anywhere text-foreground">
                          {CLI_INSTALL_COMMAND}
                        </code>
                        <CopyButton
                          label={stack.copyCliCommand}
                          getText={() => CLI_INSTALL_COMMAND}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Group 2: For your AI assistant */}
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs sm:p-5">
                  <div className="flex items-center gap-2">
                    <IconSparkles
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold">
                      {stack.groups.forAssistant}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <BidiText text={stack.paths[path].mcpNote} />
                  </p>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <IconTerminal2
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{stack.groups.claudeCode}</span>
                    </div>
                    <div
                      dir="ltr"
                      className="flex items-start justify-between gap-2 rounded-lg border bg-muted/50 p-3 text-xs"
                    >
                      <pre className="min-w-0 flex-1 font-mono leading-relaxed whitespace-pre-wrap wrap-anywhere text-foreground">
                        <code>{claudeCommand}</code>
                      </pre>
                      <CopyButton
                        key={path + '-claude'}
                        label={stack.copyClaudeCommand}
                        getText={() => claudeCommand}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-foreground">
                      <BidiText text={stack.groups.otherAssistants} />
                    </div>
                    <div
                      dir="ltr"
                      className="flex items-start justify-between gap-2 rounded-lg border bg-muted/50 p-3 text-xs"
                    >
                      <pre className="min-w-0 flex-1 overflow-x-auto font-mono leading-relaxed text-foreground">
                        <code>{mcpJson}</code>
                      </pre>
                      <CopyButton
                        key={path + '-json'}
                        label={stack.copyMcpJson}
                        getText={() => mcpJson}
                      />
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {stack.groups.mcpDisclaimer}
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* The four packages grouped as visible pairs: ui <-> ui-mcp, ravand <-> ravand-mcp */}
        <div className="mt-10 space-y-6">
          <h3 className="text-lg font-semibold">{stack.pairsTitle}</h3>
          <div className="space-y-5">
            {PAIRS.map((pair) => (
              <div
                key={pair.key}
                className="rounded-2xl border bg-muted/20 p-3 sm:p-4"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2 px-1 text-xs font-medium text-muted-foreground">
                  <span className="text-foreground">
                    {stack.pairs[pair.key]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono"
                  >
                    <span>{pair.runtime}</span>
                    <IconArrowsLeftRight
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <span>{pair.mcp}</span>
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {[pair.runtime, pair.mcp].map((pkgName, idx) => {
                    const info = stack.packages[pkgName]
                    return (
                      <div
                        key={pkgName}
                        className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border bg-card p-4"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <a
                              dir="ltr"
                              href={PACKAGE_HREFS[pkgName]}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold hover:text-primary sm:text-base"
                            >
                              {pkgName}
                              <IconArrowUpRight
                                size={15}
                                className="text-muted-foreground"
                              />
                            </a>
                            <Badge
                              variant={idx === 0 ? 'secondary' : 'outline'}
                            >
                              {info.role}
                            </Badge>
                          </div>
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            <BidiText text={info.what} />
                          </p>
                        </div>
                        <dl className="space-y-1 border-t pt-3 text-xs leading-relaxed">
                          <div>
                            <dt className="inline font-medium text-foreground">
                              {stack.whenLabel}:{' '}
                            </dt>
                            <dd className="inline text-muted-foreground">
                              <BidiText text={info.when} />
                            </dd>
                          </div>
                          <div>
                            <dt className="inline font-medium text-foreground">
                              {stack.goesWithLabel}:{' '}
                            </dt>
                            <dd className="inline text-muted-foreground">
                              <BidiText text={info.goesWith} />
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
