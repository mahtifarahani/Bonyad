import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@bonyad/ui/button'
import {
  IconArrowRight,
  IconFileCode,
  IconFolder,
  IconTerminal2,
} from '@tabler/icons-react'

import { useI18n } from '../i18n/context'
import { DocsLink } from './DocsLink'
import { BidiText } from './BidiText'
import { CopyButton } from './CopyButton'

const modules = ['Customers', 'Orders'] as const

export function AgentSection() {
  const { language, copy } = useI18n()
  const t = copy.agents
  const [feature, setFeature] = useState<(typeof modules)[number]>('Customers')
  const command =
    language.code === 'en'
      ? `pnpm ravand add list form dialog tabs ${feature}`
      : `pnpm ravand add list form dialog tabs ${feature} --locale ${language.locale}`
  const name = feature.slice(0, -1)

  return (
    <section id="agents" className="border-b bg-card/40">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className="kicker mb-4">{t.kicker}</p>
          <h2 className="section-title">{t.title}</h2>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>{t.p1}</p>
            <p>
              <BidiText text={t.p2BeforeRavand} />
              <code dir="ltr">ravand check</code>
              {t.p2Between}
              <code dir="ltr">ui_doctor</code>
              {t.p2AfterUi}
            </p>
            <p className="text-sm">
              <BidiText text={t.mcpPointer} />
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-4 text-sm font-medium">
            <DocsLink
              to="/docs/agents"
              className="inline-flex items-center gap-2 text-primary hover:underline"
            >
              {t.connect}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </DocsLink>
            <Link
              to="/sketch"
              className="inline-flex items-center gap-2 hover:underline"
            >
              {t.prototype}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
        <div className="min-w-0 rounded-xl border bg-card shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h3 className="text-sm font-medium">{t.moduleStructure}</h3>
            <div dir="ltr" className="flex gap-1">
              {modules.map((item) => (
                <Button
                  key={item}
                  variant={feature === item ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-pressed={feature === item}
                  onClick={() => setFeature(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
          <div
            dir="ltr"
            className="flex items-center gap-2 border-b bg-secondary/40 px-3 py-3 text-muted-foreground sm:px-5"
          >
            <IconTerminal2 className="size-4 shrink-0 text-primary" />
            <code className="me-auto text-xs leading-relaxed text-balance text-foreground">
              {command}
            </code>
            <CopyButton
              key={feature}
              label={t.copyScaffold}
              getText={() => command}
            />
          </div>
          <div dir="ltr" className="p-5 font-mono text-[13px]">
            <div className="flex items-center gap-2">
              <IconFolder className="size-5 text-primary" />
              src/modules/{feature}/
            </div>
            <ul className="ms-2.5 mt-2 space-y-3 border-s ps-5 text-muted-foreground">
              {[
                'Page.tsx',
                'api.ts',
                'schemas.ts',
                `components/${name}Form/{${name}Form.tsx,index.ts}`,
                'modules/Create/Page.tsx',
                'modules/Detail/Page.tsx',
                'modules/Detail/modules/Edit/Page.tsx',
              ].map((path) => (
                <li
                  key={path}
                  className="flex items-center gap-2 wrap-anywhere"
                >
                  <IconFileCode className="size-4 shrink-0" />
                  {path}
                </li>
              ))}
            </ul>
          </div>
          <p className="border-t px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            <BidiText text={t.footnote} />
          </p>
        </div>
      </div>
    </section>
  )
}
