import { useLayoutEffect } from 'react'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

import { AgentSection } from './components/AgentSection'
import { CtaFooter } from './components/CtaFooter'
import { HeroShowcase } from './components/HeroShowcase'
import { Navbar } from './components/Navbar'
import { PackagesBento } from './components/PackagesBento'
import { SketchSection } from './components/SketchSection'
import { WorkflowSection } from './components/WorkflowSection'
import { useI18n } from './i18n/context'

export function App() {
  const { language, copy, dark } = useI18n()

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = language.locale
    root.dir = language.dir
    root.classList.toggle('dark', dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
    document.title = copy.meta.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', copy.meta.description)
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', copy.meta.title)
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', copy.meta.description)
  }, [language, copy, dark])

  return (
    <DirectionProvider direction={language.dir}>
      <LocaleProvider
        locale={language.locale}
        currency={language.currency}
        strings={copy.uiStrings}
      >
        <div className="min-h-screen bg-background text-foreground">
          <Navbar />
          <main>
            <HeroShowcase />
            <AgentSection />
            <WorkflowSection />
            <PackagesBento />
            <SketchSection />
            <CtaFooter />
          </main>
        </div>
      </LocaleProvider>
    </DirectionProvider>
  )
}
