import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Outlet, useLoaderData, useRouter } from '@tanstack/react-router'
import type { loadArticle } from './article'
import type { Root } from 'fumadocs-core/page-tree'
import { RootProvider } from 'fumadocs-ui/provider/tanstack'
import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import {
  DocsPage,
  DocsTitle,
  DocsBody,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page'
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
import { useI18n } from '../i18n/context'
import { getLanguage } from '../i18n/languages'
import {
  DOCS_LOCALES,
  toDocs,
  toLanguage,
  type DocsPageEntry,
  type loadDocs,
} from './language'
import { LivePreviews } from './LivePreviews'

type DocsData = Awaited<ReturnType<typeof loadDocs>>

const DocsContext = createContext<DocsData | null>(null)
function useDocs() {
  const docs = useContext(DocsContext)
  if (!docs) throw new Error('useDocs must be used inside DocsShell')
  return docs
}

const pathname = location.pathname.replace(/(\/index\.html|\/)$/, '')
function pageTree(pages: DocsPageEntry[]): Root {
  return {
    name: 'Bonyad',
    children: Array.from(
      new Set(pages.map((p) => p.group)),
      (group, index) => ({
        type: 'folder',
        name: group,
        // The guides, and the group of the page opened first.
        defaultOpen:
          index < 2 ||
          pages.some((p) => p.group === group && p.url === pathname),
        children: pages
          .filter((p) => p.group === group)
          .map((p) => ({ type: 'page', name: p.title, url: p.url })),
      }),
    ),
  }
}

function Search(props: SharedProps) {
  const { pages } = useDocs()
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

async function copyCode(target: EventTarget, text: DocsData['text']) {
  if (!(target instanceof HTMLButtonElement)) return
  const code = target.closest('.snippet')?.querySelector('code')
  if (!code) return
  try {
    await navigator.clipboard.writeText(code.textContent)
    target.textContent = text.copied
  } catch {
    target.textContent = text.copyFailed
  }
  window.setTimeout(() => {
    target.textContent = text.copy
  }, 1800)
}
export function DocsShell() {
  const router = useRouter()
  const docs = useLoaderData({ strict: false }) as DocsData
  const { lang, pages, text } = docs
  const { dir } = getLanguage(lang)
  const tree = useMemo(() => pageTree(pages), [pages])
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
  }, [lang, dir])
  // The site has one language: the page's becomes the landing's too.
  const { setLanguage } = useI18n()
  useEffect(() => setLanguage(lang), [lang, setLanguage])
  return (
    <DocsContext value={docs}>
      <RootProvider
        dir={dir}
        i18n={{
          locale: lang,
          locales: DOCS_LOCALES,
          translations: text.fumadocs,
          onLocaleChange: (next) => {
            void router.navigate({
              href: toDocs(next, location.pathname) + location.hash,
            })
          },
        }}
        theme={{ defaultTheme: 'light', storageKey: 'bonyad-docs-theme' }}
        search={{ SearchDialog: Search }}
      >
        <DocsLayout
          key={lang}
          tree={tree}
          githubUrl={GITHUB_URL}
          nav={{
            url: toLanguage(lang, '/'),
            title: (
              <span className="flex items-center gap-2 text-lg font-semibold">
                <BonyadLogo className="size-7" />
                Bonyad{' '}
                <span className="text-sm font-normal text-fd-muted-foreground">
                  {text.docs}
                </span>
              </span>
            ),
          }}
        >
          <Outlet />
        </DocsLayout>
      </RootProvider>
    </DocsContext>
  )
}

export function Article() {
  const router = useRouter()
  const bodyRef = useRef<HTMLDivElement>(null)
  const { lang, text } = useDocs()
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DocsTitle>{title}</DocsTitle>
        <div className="flex items-center gap-2">
          <MarkdownCopyButton markdownUrl={path + '.md'} />
          <ViewOptionsPopover
            markdownUrl={path + '.md'}
            pageUrl={location.origin + path + '.md'}
          />
        </div>
      </div>
      <DocsBody
        ref={bodyRef}
        onClick={(event) => {
          const target = event.target
          if (!(target instanceof Element)) return
          if (target instanceof HTMLButtonElement)
            return void copyCode(target, text)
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
      <LivePreviews
        containerRef={bodyRef}
        pageKey={path}
        lang={lang === 'fa' ? 'fa' : 'en'}
      />
    </DocsPage>
  )
}
