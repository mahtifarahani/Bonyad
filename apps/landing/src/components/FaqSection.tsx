import { useI18n } from '../i18n/context'
import { BidiText } from './BidiText'

/** Every answer is open: people skim them, and AI crawlers quote what is in the page. */
export function FaqSection() {
  const { faq } = useI18n().copy
  return (
    <section id="faq" className="border-b">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 className="section-title">{faq.title}</h2>
        <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {faq.items.map(({ question, answer }) => (
            <div key={question}>
              <h3 className="text-base font-semibold text-pretty">
                <BidiText text={question} />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                <BidiText text={answer} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
