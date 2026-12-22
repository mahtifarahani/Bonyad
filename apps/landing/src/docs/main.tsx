import { useLayoutEffect, useState } from 'react'
import { Outlet, useLoaderData, useRouter } from '@tanstack/react-router'
import type { loadArticle } from './article'
import type { Root } from 'fumadocs-core/page-tree'
import { RootProvider } from 'fumadocs-ui/provider/tanstack'
import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import { DocsPage, DocsTitle, DocsBody } from 'fumadocs-ui/layouts/docs/page'
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search'
import { BonyadLogo } from '../components/BonyadLogo'
import { GITHUB_URL } from '../content/copy'

type Page = { title: string; url: string; group: string; keywords: string }
const pages = Object.values(
  import.meta.glob<Page[]>('./generated.json', {
    eager: true,
    import: 'default',
  }),
)[0]
const pathname = location.pathname.replace(/(\/index\.html|\/)$/, '')
const tree: Root = {
  name: 'Bonyad',
  children: Array.from(new Set(pages.map((p) => p.group)), (group) => ({
    type: 'folder',
    name: group,
    defaultOpen:
      group === 'Getting started' ||
      group === 'Build a panel' ||
      pages.some((p) => p.group === group && p.url === pathname),
    children: pages
      .filter((p) => p.group === group)
      .map((p) => ({ type: 'page', name: p.title, url: p.url })),
  })),
}

function Search(props: SharedProps) {
  const [search, setSearch] = useState('')
  const words = search.toLowerCase().trim().split(/\s+/)
  const results = pages
    .flatMap(({ title, group, url, keywords }) => {
      const name = (
        title +
        ' ' +
        url +
        ' ' +
        title.replaceAll(' ', '')
      ).toLowerCase()
      if (
        !words.every((word) => name.includes(word) || keywords.includes(word))
      )
        return []
      return [
        {
          type: 'page' as const,
          id: url,
          url,
          content: title,
          breadcrumbs: [group],
          rank: words.filter((word) => name.includes(word)).length,
        },
      ]
    })
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 15)
  return (
    <SearchDialog {...props} search={search} onSearchChange={setSearch}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={results} />
      </SearchDialogContent>
    </SearchDialog>
  )
}

async function copyCode(target: EventTarget) {
  if (!(target instanceof HTMLButtonElement)) return
  const code = target.closest('.snippet')?.querySelector('code')
  if (!code) return
  try {
    await navigator.clipboard.writeText(code.textContent)
    target.textContent = 'Copied'
  } catch {
    target.textContent = 'Select code to copy'
  }
  window.setTimeout(() => {
    target.textContent = 'Copy'
  }, 1800)
}
export function DocsShell() {
  useLayoutEffect(() => {
    document.documentElement.lang = 'en'
    document.documentElement.dir = 'ltr'
  }, [])
  return (
    <RootProvider
      theme={{ defaultTheme: 'light', storageKey: 'bonyad-docs-theme' }}
      search={{ SearchDialog: Search }}
    >
      <DocsLayout
        tree={tree}
        githubUrl={GITHUB_URL}
        nav={{
          url: '/',
          title: (
            <span className="flex items-center gap-2 text-lg font-semibold">
              <BonyadLogo className="size-7" />
              Bonyad{' '}
              <span className="text-sm font-normal text-fd-muted-foreground">
                Docs
              </span>
            </span>
          ),
        }}
      >
        <Outlet />
      </DocsLayout>
    </RootProvider>
  )
}

export function Article() {
  const router = useRouter()
  const { path, title, description, toc, body } = useLoaderData({
    strict: false,
  }) as Awaited<ReturnType<typeof loadArticle>>
  useLayoutEffect(() => {
    document.title = title + ' · Bonyad Docs'
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description)
  }, [title, description])
  return (
    <DocsPage key={path} toc={toc}>
      <DocsTitle>{title}</DocsTitle>
      <DocsBody
        onClick={(event) => {
          const target = event.target
          if (!(target instanceof Element)) return
          if (target instanceof HTMLButtonElement) return void copyCode(target)
          // Markdown links are plain anchors. Preserve native modified clicks
          // and same-page fragments, and use the router for other articles.
          const link = target.closest<HTMLAnchorElement>('a[href^="/docs"]')
          if (
            !link ||
            link.target ||
            link.hasAttribute('download') ||
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return
          event.preventDefault()
          void router.navigate({
            href: link.href.slice(location.origin.length),
          })
        }}
        dangerouslySetInnerHTML={{ __html: body }}
      />
    </DocsPage>
  )
}
