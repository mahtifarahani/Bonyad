// Sketch's interface language: English (left to right) by default, or Persian (right to left).
// The choice is kept per browser; changing it reloads the page, so every label, number and date
// format, read once from here, follows it. The panels the agent builds stay Persian either way.

export type Locale = 'en' | 'fa'

const STORAGE_KEY = 'sketch.locale'

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'fa') return saved
  } catch {
    // Storage may be blocked; fall back to the build's default.
  }
  // VITE_SKETCH_LOCALE=fa makes Persian the default (the tests use it).
  return import.meta.env?.VITE_SKETCH_LOCALE === 'fa' ? 'fa' : 'en'
}

export const LOCALE: Locale = initialLocale()
export const IS_FA = LOCALE === 'fa'
export const DIR: 'rtl' | 'ltr' = IS_FA ? 'rtl' : 'ltr'
/** The `Intl` locale for numbers and dates: Persian digits and the Persian calendar in Persian. */
export const INTL_LOCALE = IS_FA ? 'fa-IR' : 'en-US'

if (typeof document !== 'undefined') {
  document.documentElement.lang = LOCALE
  document.documentElement.dir = DIR
  document.title = IS_FA ? 'اسکچ' : 'Sketch'
}

/** The text for the interface language. */
export function tx(fa: string, en: string): string {
  return IS_FA ? fa : en
}

export function setLocale(next: Locale): void {
  if (next === LOCALE) return
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Without storage the choice cannot outlive the reload.
    return
  }
  location.reload()
}
