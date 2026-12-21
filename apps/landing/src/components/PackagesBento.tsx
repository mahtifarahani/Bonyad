import { Link } from '@tanstack/react-router'
import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react'
import { copy, packages, type Locale } from '../content/copy'
import { trackPointer } from '../pointer'
import { CopyButton } from './CopyButton'
import { Foundation } from './Foundation'

export function PackagesBento({ locale }: { locale: Locale }) {
  const { nav, stack } = copy[locale]
  return (
    <section id="packages" className="border-b py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="kicker mb-4">{nav.packages}</p>
        <h2 className="section-title">{stack.title}</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
          {stack.subtitle}
        </p>
        <Link
          to="/docs/adoption"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          {locale === 'fa'
            ? 'راهنمای استفاده در چند تیم'
            : 'Roll out Bonyad across teams'}
          <IconArrowRight size={16} className="rtl:rotate-180" />
        </Link>
        <div className="mt-9 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <ul className="divide-y border-y">
            {packages.map((pkg) => (
              <li className="py-4" key={pkg.name}>
                <a
                  dir="ltr"
                  href={pkg.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-base font-semibold hover:text-primary"
                >
                  {pkg.name}
                  <IconArrowUpRight
                    size={16}
                    className="text-muted-foreground"
                  />
                </a>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {pkg[locale]}
                </p>
                <div
                  dir="ltr"
                  className="mt-2 flex items-center justify-between gap-2 rounded-sm bg-muted/60 ps-3 text-xs text-foreground/85"
                >
                  <code className="wrap-anywhere select-all">
                    {pkg.command}
                  </code>
                  <CopyButton
                    locale={locale}
                    label={
                      locale === 'fa'
                        ? 'کپی دستور ' + pkg.name
                        : 'Copy command for ' + pkg.name
                    }
                    getText={() => pkg.command}
                  />
                </div>
              </li>
            ))}
          </ul>
          <div className="mx-auto w-full max-w-lg" onPointerMove={trackPointer}>
            <Foundation locale={locale} />
          </div>
        </div>
      </div>
    </section>
  )
}
