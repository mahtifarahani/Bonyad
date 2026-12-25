import { localeDirection } from '@bonyad/ui/lib/locale'

import en from './locales/en'
import type { LandingCopy } from './types'

interface LanguageInput<Code extends string> {
  readonly code: Code
  readonly nativeName: string
  readonly locale: string
  readonly currency?: string
  readonly load: () => Promise<LandingCopy>
}

const defineLanguage = <Code extends string>(entry: LanguageInput<Code>) => ({
  ...entry,
  dir: localeDirection(entry.locale),
})

/**
 * Supported landing languages. Adding a language is one copy file in `./locales/`
 * plus one line here. English is bundled; all other languages load lazily.
 */
export const LANGUAGES = [
  defineLanguage({
    code: 'en',
    nativeName: 'English',
    locale: 'en-US',
    currency: 'USD',
    load: () => Promise.resolve(en),
  }),
  defineLanguage({
    code: 'fa',
    nativeName: 'فارسی',
    locale: 'fa-IR',
    load: () => import('./locales/fa').then((m) => m.default),
  }),
  defineLanguage({
    code: 'ar',
    nativeName: 'العربية',
    locale: 'ar-EG',
    currency: 'EGP',
    load: () => import('./locales/ar').then((m) => m.default),
  }),
  defineLanguage({
    code: 'de',
    nativeName: 'Deutsch',
    locale: 'de-DE',
    currency: 'EUR',
    load: () => import('./locales/de').then((m) => m.default),
  }),
  defineLanguage({
    code: 'fr',
    nativeName: 'Français',
    locale: 'fr-FR',
    currency: 'EUR',
    load: () => import('./locales/fr').then((m) => m.default),
  }),
  defineLanguage({
    code: 'es',
    nativeName: 'Español',
    locale: 'es-ES',
    currency: 'EUR',
    load: () => import('./locales/es').then((m) => m.default),
  }),
  defineLanguage({
    code: 'hi',
    nativeName: 'हिन्दी',
    locale: 'hi-IN',
    currency: 'INR',
    load: () => import('./locales/hi').then((m) => m.default),
  }),
  defineLanguage({
    code: 'zh',
    nativeName: '简体中文',
    locale: 'zh-CN',
    currency: 'CNY',
    load: () => import('./locales/zh').then((m) => m.default),
  }),
] as const

export type Language = (typeof LANGUAGES)[number]
export type LanguageCode = Language['code']

export const DEFAULT_LANGUAGE: LanguageCode = 'en'

const BY_CODE = new Map<string, Language>(
  LANGUAGES.map((item) => [item.code, item]),
)

export function isLanguageCode(
  value: string | null | undefined,
): value is LanguageCode {
  return value != null && BY_CODE.has(value.toLowerCase())
}

export function getLanguage(code: LanguageCode): Language {
  return BY_CODE.get(code)!
}

const copyCache = new Map<LanguageCode, LandingCopy>([['en', en]])
const pendingLoads = new Map<LanguageCode, Promise<LandingCopy>>()

export function getCachedCopy(code: LanguageCode): LandingCopy | undefined {
  return copyCache.get(code)
}

export function loadCopy(code: LanguageCode): Promise<LandingCopy> {
  const cached = copyCache.get(code)
  if (cached) return Promise.resolve(cached)
  const inflight = pendingLoads.get(code)
  if (inflight) return inflight
  const promise = getLanguage(code)
    .load()
    .then((loaded) => {
      copyCache.set(code, loaded)
      return loaded
    })
    .finally(() => pendingLoads.delete(code))
  pendingLoads.set(code, promise)
  return promise
}

const STORAGE_KEY = 'bonyad-landing-lang'

/**
 * Matches a BCP 47 tag from `navigator.languages`.
 * Traditional Chinese (`zh-TW`, `zh-HK`, `zh-Hant*`) returns undefined so the
 * visitor falls through to their next preferred language rather than Simplified.
 */
export function matchNavigatorLanguage(tag: string): LanguageCode | undefined {
  const normalized = tag.trim().replaceAll('_', '-')
  if (!normalized) return undefined
  try {
    const parsed = new Intl.Locale(normalized)
    const lang = parsed.language.toLowerCase()
    if (lang === 'zh') {
      const script = parsed.script?.toLowerCase()
      const region = parsed.region?.toUpperCase()
      if (
        script === 'hant' ||
        region === 'TW' ||
        region === 'HK' ||
        region === 'MO'
      ) {
        return undefined
      }
      if (
        script === 'hans' ||
        region === 'CN' ||
        region === 'SG' ||
        (!script && !region)
      ) {
        return 'zh'
      }
      return undefined
    }
    return isLanguageCode(lang) ? lang : undefined
  } catch {
    return undefined
  }
}

export function detectInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE

  const param = new URLSearchParams(window.location.search)
    .get('lang')
    ?.toLowerCase()
  if (isLanguageCode(param)) return param

  try {
    const stored = localStorage.getItem(STORAGE_KEY)?.toLowerCase()
    if (isLanguageCode(stored)) return stored
  } catch {
    /* Storage may be blocked. */
  }

  const preferred =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : []
  for (const tag of preferred) {
    const match = matchNavigatorLanguage(tag)
    if (match) return match
  }

  return DEFAULT_LANGUAGE
}

export function persistLanguage(code: LanguageCode): void {
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* Storage may be blocked. */
  }
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', code)
      window.history.replaceState(window.history.state, '', url.toString())
    }
  } catch {
    /* History API may be restricted. */
  }
}

export { en as defaultCopy }
