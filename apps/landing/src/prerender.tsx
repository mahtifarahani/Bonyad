import { text } from 'node:stream/consumers'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { prerenderToNodeStream } from 'react-dom/static'

import { benchmark } from './content/benchmark'
import { toLanguage } from './docs/language'
import { I18nProvider } from './i18n/context'
import { LANGUAGES, loadCopy } from './i18n/languages'
import { LANDING_PAGES, landingRoutes } from './landing-routes'

/** Every landing page in every language, for scripts/prerender.mjs. */
export async function renderPages() {
  const pages = []
  for (const { code, locale, dir } of LANGUAGES) {
    const copy = await loadCopy(code)
    for (const { path: page, head } of LANDING_PAGES) {
      const path = toLanguage(code, page)
      const root = createRootRoute()
      const router = createRouter({
        routeTree: root.addChildren(landingRoutes(root)),
        history: createMemoryHistory({ initialEntries: [path] }),
      })
      await router.load()
      const { prelude } = await prerenderToNodeStream(
        <I18nProvider initialCode={code}>
          <RouterProvider router={router} />
        </I18nProvider>,
        {
          // Lazy parts go in their place, not in scripts that move them there.
          progressiveChunkSize: Infinity,
          onError(error) {
            throw error
          },
        },
      )
      const [title, description] = head(copy)
      pages.push({
        path,
        locale,
        dir,
        title,
        description,
        // Sample results are made up: no search engine may quote them.
        noindex: page === '/benchmark' && benchmark.sample === true,
        siteDescription: copy.meta.description,
        faq: page === '/' ? copy.faq.items : undefined,
        alternates: LANGUAGES.map((item) => [
          item.code,
          toLanguage(item.code, page),
        ]),
        markdown: (code === 'en' ? '' : '/docs/' + code) + '/llms.txt',
        html: await text(prelude),
      })
    }
  }
  return pages
}
