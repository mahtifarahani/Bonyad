import { LANGUAGES, type LanguageCode } from '../i18n/languages'

export type DocsPageEntry = {
  title: string
  url: string
  group: string
  keywords: string
}
/** The site's own words in a docs language: `ui` in content/<code>/reference.json. */
type DocsText = {
  docs: string
  copy: string
  copied: string
  copyFailed: string
  /** Fumadocs' texts. A key is its English text, then where it is shown. */
  fumadocs?: Record<string, string>
}
const ENGLISH: DocsText = {
  docs: 'Docs',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Select code to copy',
}

const files = import.meta.glob<{ ui?: DocsText; pages: DocsPageEntry[] }>(
  './generated/*.json',
  { import: 'default' },
)

/** The landing's languages that have docs: English at /docs, the others at /docs/<code>. */
export const DOCS_LANGUAGES = LANGUAGES.filter(
  ({ code }) => `./generated/${code}.json` in files,
)
export const DOCS_LOCALES = DOCS_LANGUAGES.map(({ code, nativeName }) => ({
  locale: code,
  name: nativeName,
}))

export async function loadDocs(lang: LanguageCode) {
  const { ui, pages } = await files[`./generated/${lang}.json`]()
  return { lang, pages, text: ui ?? ENGLISH }
}

const PREFIX = new RegExp(
  `^/docs(/(${DOCS_LANGUAGES.map(({ code }) => code).join('|')})(?=[/#]|$))?`,
)
/** The same docs page in another language, English if it has no docs. */
export function toDocs(code: string, path: string) {
  const own = DOCS_LANGUAGES.some((item) => item.code === code && code !== 'en')
  return (own ? '/docs/' + code : '/docs') + path.replace(PREFIX, '')
}

const OTHERS = LANGUAGES.flatMap(({ code }) => (code === 'en' ? [] : [code]))
const LANGUAGE_IN_PATH = new RegExp(
  `^(?:/docs)?/(${OTHERS.join('|')})(?=[/#]|$)`,
)
/** The language in a page's address: none in an English one. */
export function languageInPath(path: string) {
  return LANGUAGE_IN_PATH.exec(path)?.[1] as LanguageCode | undefined
}
/** The same page of the site in another language: /fa, /fa/sketch, /docs/fa/start. */
export function toLanguage(code: string, path: string) {
  if (/^\/docs(?=[/#]|$)/.test(path)) return toDocs(code, path)
  const page = path.replace(LANGUAGE_IN_PATH, '').replace(/^\/(?=#|$)/, '')
  const url = (code === 'en' ? '' : '/' + code) + page
  return url.startsWith('/') ? url : '/' + url
}
