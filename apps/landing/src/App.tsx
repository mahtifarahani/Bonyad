import { useLayoutEffect, useState } from 'react'
import { DirectionProvider } from '@bonyad/ui/direction'

import { CtaFooter } from './components/CtaFooter'
import { HeroShowcase } from './components/HeroShowcase'
import { Navbar } from './components/Navbar'
import { PackagesBento } from './components/PackagesBento'
import { WorkflowSection } from './components/WorkflowSection'
import type { Locale } from './content/copy'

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
      ?.setAttribute(
        'content',
        'Build admin panels with shared React components, routing, permissions, forms and tables.',
      )
    document.title =
      locale === 'fa'
        ? 'بنیاد · Bonyad — فاندیشن UI و پنل ادمین دوزبانه'
        : 'Bonyad · Open-Source Bilingual UI & Admin Panel Foundation'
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
          <WorkflowSection locale={locale} />
          <PackagesBento locale={locale} />
          <CtaFooter locale={locale} />
        </main>
      </div>
    </DirectionProvider>
  )
}
