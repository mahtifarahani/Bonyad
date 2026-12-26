import {
  Component,
  useEffect,
  useLayoutEffect,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'

type ExampleModule = Record<string, ComponentType>
type DemoModule = { default: ComponentType }

const exampleModules = import.meta.glob<ExampleModule>([
  './examples/*-example.tsx',
  '../../../storybook/src/examples/*-example.tsx',
])
const demoModules = import.meta.glob<DemoModule>([
  './demos/*/*.tsx',
  './demos.fa/*/*.tsx',
])

// shadcn's examples are Persian in Storybook, and English in ./examples.
/** Persian pages show Persian samples; every other language shows the English ones. */
export type SampleLanguage = 'en' | 'fa'

const EXAMPLES = { en: './examples', fa: '../../../storybook/src/examples' }

const moduleCache = new Map<string, Promise<ExampleModule | DemoModule>>()

function loadPreviewComponent(
  lang: SampleLanguage,
  component: string,
  example: string,
): Promise<ComponentType> {
  if (example.startsWith('demo:')) {
    const slug = example.slice('demo:'.length)
    // The Jalali calendar's demos are Persian already, so they are not in demos.fa.
    const key = [
      `./demos${lang === 'fa' ? '.fa' : ''}/${component}/${slug}.tsx`,
      `./demos/${component}/${slug}.tsx`,
    ].find((path) => demoModules[path])
    const loader = key && demoModules[key]
    if (!loader) {
      return Promise.reject(
        new Error(`Missing demo module: ${component}/${slug}`),
      )
    }
    let promise = moduleCache.get(key)
    if (!promise) {
      promise = loader()
      moduleCache.set(key, promise)
    }
    return promise.then((mod) => {
      const Comp = (mod as DemoModule).default
      if (typeof Comp !== 'function') {
        throw new Error(`Demo ${key} has no default export`)
      }
      return Comp
    })
  }

  const key = `${EXAMPLES[lang]}/${component}-example.tsx`
  const loader = exampleModules[key]
  if (!loader) {
    return Promise.reject(new Error(`Missing example module: ${key}`))
  }
  let promise = moduleCache.get(key)
  if (!promise) {
    promise = loader()
    moduleCache.set(key, promise)
  }
  return promise.then((mod) => {
    const Comp = (mod as ExampleModule)[example]
    if (typeof Comp !== 'function') {
      throw new Error(`Example "${example}" not exported from ${key}`)
    }
    return Comp
  })
}

// The previews are in the page's language. Only the Jalali calendar is always Persian.
const PERSIAN_COMPONENTS = new Set(['jalali-calendar'])

function DocsToaster({ lang }: { lang: SampleLanguage }) {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )

  useEffect(() => {
    const sync = () =>
      setDark(document.documentElement.classList.contains('dark'))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [])

  return (
    <DirectionProvider direction={lang === 'fa' ? 'rtl' : 'ltr'}>
      <LocaleProvider locale={lang === 'fa' ? 'fa-IR' : 'en-US'}>
        <Toaster theme={dark ? 'dark' : 'light'} />
      </LocaleProvider>
    </DirectionProvider>
  )
}

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { hasError: boolean }

class PreviewErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Contained to this preview box so the docs page stays usable.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="live-preview-error" role="alert">
          Preview could not be rendered.
        </div>
      )
    }
    return this.props.children
  }
}

function usePreventPreviewHashScroll(active: boolean) {
  useEffect(() => {
    if (!active) return
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest<HTMLAnchorElement>('a[href="#"]')
      // Popups render under <body>, but keep shadcn's data-slot.
      if (anchor?.closest('.live-preview, [data-slot]')) event.preventDefault()
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [active])
}

type PreviewSlot = {
  id: string
  element: HTMLElement
  component: string
  example: string
}

function PreviewMount({
  slot,
  lang,
}: {
  slot: PreviewSlot
  lang: SampleLanguage
}) {
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )
  const [Loaded, setLoaded] = useState<ComponentType | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (visible) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(slot.element)
    return () => observer.disconnect()
  }, [slot.element, visible])

  useEffect(() => {
    if (!visible) return
    let cancelled = false
    loadPreviewComponent(lang, slot.component, slot.example).then(
      (Comp) => {
        if (!cancelled) setLoaded(() => Comp)
      },
      () => {
        if (!cancelled) setFailed(true)
      },
    )
    return () => {
      cancelled = true
    }
  }, [lang, slot.component, slot.example, visible])

  if (failed) {
    return (
      <div className="live-preview-error" role="alert">
        Preview could not be loaded.
      </div>
    )
  }

  if (!Loaded) return null

  const persian = lang === 'fa' || PERSIAN_COMPONENTS.has(slot.component)
  const dir = persian ? 'rtl' : 'ltr'
  const locale = persian ? 'fa-IR' : 'en-US'

  return (
    <PreviewErrorBoundary>
      <DirectionProvider direction={dir}>
        <LocaleProvider locale={locale} currency={persian ? undefined : 'USD'}>
          <TooltipProvider>
            <div
              dir={dir}
              lang={locale}
              data-preview-stage={slot.component}
              className="live-preview-stage not-prose font-sans"
            >
              <Loaded />
            </div>
          </TooltipProvider>
        </LocaleProvider>
      </DirectionProvider>
    </PreviewErrorBoundary>
  )
}

export function LivePreviews({
  containerRef,
  pageKey,
  lang,
}: {
  containerRef: RefObject<HTMLDivElement | null>
  pageKey: string
  lang: SampleLanguage
}) {
  const [slots, setSlots] = useState<PreviewSlot[]>([])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) {
      setSlots([])
      return
    }
    const found: PreviewSlot[] = []
    container
      .querySelectorAll<HTMLElement>(
        '.live-preview[data-preview][data-example]',
      )
      .forEach((element, index) => {
        const component = element.dataset.preview
        const example = element.dataset.example
        if (!component || !example) return
        found.push({
          id: `${pageKey}:${index}:${component}:${example}`,
          element,
          component,
          example,
        })
      })
    setSlots(found)
    return () => setSlots([])
  }, [containerRef, pageKey])

  usePreventPreviewHashScroll(slots.length > 0)

  if (slots.length === 0) return null

  return (
    <>
      <DocsToaster lang={lang} />
      {slots.map((slot) =>
        createPortal(
          <PreviewMount slot={slot} lang={lang} />,
          slot.element,
          slot.id,
        ),
      )}
    </>
  )
}
