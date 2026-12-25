import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  defaultCopy,
  detectInitialLanguage,
  getCachedCopy,
  getLanguage,
  loadCopy,
  persistLanguage,
  type Language,
  type LanguageCode,
} from './languages'
import type { LandingCopy } from './types'

interface I18nContextValue {
  code: LanguageCode
  language: Language
  copy: LandingCopy
  setLanguage: (code: LanguageCode) => void
  dark: boolean
  toggleTheme: () => void
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({
  initialCode,
  children,
}: {
  initialCode?: LanguageCode
  children: ReactNode
}) {
  const [active, setActive] = useState<{
    code: LanguageCode
    copy: LandingCopy
  }>(() => {
    const code = initialCode ?? detectInitialLanguage()
    return { code, copy: getCachedCopy(code) ?? defaultCopy }
  })
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false,
  )

  useEffect(() => {
    if (getCachedCopy(active.code)) return
    let cancelled = false
    void loadCopy(active.code).then((loaded) => {
      if (!cancelled) setActive({ code: active.code, copy: loaded })
    })
    return () => {
      cancelled = true
    }
  }, [active.code])

  const setLanguage = useCallback((nextCode: LanguageCode) => {
    persistLanguage(nextCode)
    const cached = getCachedCopy(nextCode)
    if (cached) {
      setActive({ code: nextCode, copy: cached })
      return
    }
    void loadCopy(nextCode).then((loaded) => {
      setActive({ code: nextCode, copy: loaded })
    })
  }, [])

  const toggleTheme = useCallback(() => {
    setDark((prev) => {
      const next = !prev
      try {
        localStorage.setItem('bonyad-docs-theme', next ? 'dark' : 'light')
      } catch {
        /* Storage may be blocked. */
      }
      return next
    })
  }, [])

  const currentCopy = getCachedCopy(active.code) ?? active.copy

  const value = useMemo<I18nContextValue>(
    () => ({
      code: active.code,
      language: getLanguage(active.code),
      copy: currentCopy,
      setLanguage,
      dark,
      toggleTheme,
    }),
    [active.code, currentCopy, setLanguage, dark, toggleTheme],
  )

  return <I18nContext value={value}>{children}</I18nContext>
}

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}

/** Loads a copy object for any language code (used by the independent Hero Playground). */
export function useLoadedCopy(code: LanguageCode): LandingCopy {
  const [loaded, setLoaded] = useState<{
    code: LanguageCode
    copy: LandingCopy
  }>(() => ({
    code,
    copy: getCachedCopy(code) ?? defaultCopy,
  }))

  useEffect(() => {
    if (getCachedCopy(code)) return
    let cancelled = false
    void loadCopy(code).then((nextCopy) => {
      if (!cancelled) setLoaded({ code, copy: nextCopy })
    })
    return () => {
      cancelled = true
    }
  }, [code])

  return getCachedCopy(code) ?? loaded.copy
}
