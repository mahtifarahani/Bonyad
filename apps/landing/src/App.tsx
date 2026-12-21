import { useLayoutEffect, useState } from 'react'
import { DirectionProvider } from '@bonyad/ui/direction'

import { AgentSection } from './components/AgentSection'
import { CtaFooter } from './components/CtaFooter'
import { HeroShowcase } from './components/HeroShowcase'
import { Navbar } from './components/Navbar'
import { PackagesBento } from './components/PackagesBento'
import { SketchSection } from './components/SketchSection'
import { WorkflowSection } from './components/WorkflowSection'
import { copy, type Locale } from './content/copy'

export function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )

  const dir = locale === 'fa' ? 'rtl' : 'ltr'

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = locale
    root.dir = dir
    root.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', copy[locale].hero.subtitle)
    document.title =
      locale === 'fa'
        ? 'بنیاد | زیرساخت ساخت پنل مدیریت برای تیم‌ها و ایجنت‌ها'
        : 'Bonyad · React admin panels for teams and AI agents'
  }, [locale, dir, dark])

  return (
    <DirectionProvider direction={dir}>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar
          locale={locale}
          onToggleLocale={() => setLocale((l) => (l === 'fa' ? 'en' : 'fa'))}
          dark={dark}
          onToggleTheme={() => {
            setDark(!dark)
            try {
              localStorage.setItem('bonyad-docs-theme', dark ? 'light' : 'dark')
            } catch {
              /* Storage may be blocked. */
            }
          }}
        />
        <main>
          <HeroShowcase locale={locale} />
          <AgentSection locale={locale} />
          <WorkflowSection locale={locale} />
          <PackagesBento locale={locale} />
          <SketchSection locale={locale} />
          <CtaFooter locale={locale} />
        </main>
      </div>
    </DirectionProvider>
  )
}
