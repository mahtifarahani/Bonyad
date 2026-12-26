import { useLayoutEffect } from 'react'

import { useI18n } from './context'

/** Puts the page's title, description, language, direction and theme on the document. */
export function usePageHead(title: string, description: string) {
  const { language, dark } = useI18n()

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = language.locale
    root.dir = language.dir
    root.classList.toggle('dark', dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
    document.title = title
    for (const [selector, content] of [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
    ])
      document.querySelector(selector)?.setAttribute('content', content)
  }, [language, dark, title, description])
}
