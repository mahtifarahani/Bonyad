import { buttonVariants } from '@bonyad/ui/button'
import { IconExternalLink, IconGitBranch } from '@tabler/icons-react'
import { Link, Outlet } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { REPOSITORY_URL, STORYBOOK_URL } from '../lib/links'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/components', label: 'Components' },
  { to: '/ravand', label: 'Ravand' },
  { to: '/brandbook', label: 'Brandbook' },
  { to: '/configs', label: 'Configs' },
  { to: '/wiki', label: 'Wiki' },
] as const

/** Header with the site navigation, the page, and a footer. English, left to right. */
export function SiteShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm text-primary-foreground">
              ب
            </span>
            Bonyad
          </Link>
          <nav
            aria-label="Main"
            className="flex min-w-0 flex-1 gap-1 overflow-x-auto"
          >
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === '/' }}
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'text-muted-foreground',
                )}
                activeProps={{
                  className: 'bg-muted text-foreground',
                  'aria-current': 'page',
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <a
            href={STORYBOOK_URL}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'hidden sm:inline-flex',
            )}
          >
            Storybook
            <IconExternalLink data-icon="inline-end" />
          </a>
          <a
            href={REPOSITORY_URL}
            className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
            aria-label="Repository"
          >
            <IconGitBranch />
          </a>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <Outlet />
      </main>
      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground">
          Bonyad · Open-source UI &amp; admin panel foundation. Everything on
          this site is read from the repository.
        </div>
      </footer>
    </div>
  )
}
