import { useLayoutEffect } from 'react'
import {
  createRoute,
  lazyRouteComponent,
  Outlet,
  type AnyRootRoute,
} from '@tanstack/react-router'

import { toLanguage } from './docs/language'
import { useI18n } from './i18n/context'
import { LANGUAGES, loadCopy, type LanguageCode } from './i18n/languages'
import type { LandingCopy } from './i18n/types'

/**
 * Every landing page. Adding one is a line here: it gets its route, its HTML file and its
 * place in the sitemap in every language (scripts/prerender.mjs).
 */
export const LANDING_PAGES = [
  {
    path: '/',
    component: lazyRouteComponent(() => import('./App'), 'App'),
    head: ({ meta }: LandingCopy) => [meta.title, meta.description],
  },
  {
    path: '/sketch',
    component: lazyRouteComponent(() => import('./SketchPage'), 'SketchPage'),
    head: ({ meta }: LandingCopy) => [meta.sketchTitle, meta.sketchDescription],
  },
  {
    path: '/benchmark',
    component: lazyRouteComponent(
      () => import('./BenchmarkPage'),
      'BenchmarkPage',
    ),
    head: ({ meta }: LandingCopy) => [
      meta.benchmarkTitle,
      meta.benchmarkDescription,
    ],
  },
]

/** An address per language: / and /sketch, /fa and /fa/sketch. */
export const landingRoutes = (root: AnyRootRoute) =>
  LANGUAGES.map(({ code }) => {
    const language = createRoute({
      getParentRoute: () => root,
      id: 'landing-' + code,
      // A language that fails to load must not leave the page blank: English shows instead.
      loader: () =>
        loadCopy(code).then(
          () => undefined,
          () => undefined,
        ),
      component: () => <InLanguage code={code} />,
    })
    return language.addChildren(
      LANDING_PAGES.map(({ path, component }) =>
        createRoute({
          getParentRoute: () => language,
          path: toLanguage(code, path),
          component,
        }),
      ),
    )
  })

function InLanguage({ code }: { code: LanguageCode }) {
  const { setLanguage } = useI18n()
  // Before paint: the page never shows in the language the visitor came from.
  useLayoutEffect(() => setLanguage(code), [code, setLanguage])
  return <Outlet />
}
