import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

import { AgentSection } from './components/AgentSection'
import { BenchmarkTeaser } from './components/BenchmarkTeaser'
import { CtaFooter } from './components/CtaFooter'
import { FaqSection } from './components/FaqSection'
import { GitHubStarToast } from './components/GitHubStarToast'
import { HeroShowcase } from './components/HeroShowcase'
import { Navbar } from './components/Navbar'
import { PackagesBento } from './components/PackagesBento'
import { SketchSection } from './components/SketchSection'
import { WorkflowSection } from './components/WorkflowSection'
import { useI18n } from './i18n/context'
import { usePageHead } from './i18n/usePageHead'

export function App() {
  const { language, copy } = useI18n()
  usePageHead(copy.meta.title, copy.meta.description)

  return (
    <DirectionProvider direction={language.dir}>
      <LocaleProvider
        locale={language.locale}
        currency={language.currency}
        strings={copy.uiStrings}
      >
        <div className="min-h-screen bg-background text-foreground">
          <Navbar />
          <GitHubStarToast />
          <main>
            <HeroShowcase />
            <BenchmarkTeaser />
            <AgentSection />
            <WorkflowSection />
            <PackagesBento />
            <SketchSection />
            <FaqSection />
            <CtaFooter />
          </main>
        </div>
      </LocaleProvider>
    </DirectionProvider>
  )
}
