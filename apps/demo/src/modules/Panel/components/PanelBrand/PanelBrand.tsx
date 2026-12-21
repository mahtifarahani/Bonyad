import { pick, useDemoLocale } from '../../i18n'

const BONYAD_LOGO_PATH =
  'M2 2H22L28 8V12L24 16L30 22V24L24 30H2V10L10 18V24H20L22 22L18 18H14L8 12H18L20 10L18 8H8Z'

/** Compact brand header rendered at the top of the panel sidebar. */
export function PanelBrand() {
  const { locale } = useDemoLocale()

  return (
    <div className="flex items-center gap-2.5 px-2 py-1.5 in-data-[slot=main-header-brand]:gap-2 in-data-[slot=main-header-brand]:p-0">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary in-data-[slot=main-header-brand]:size-8">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
          className="size-5 in-data-[slot=main-header-brand]:size-4"
        >
          <path d={BONYAD_LOGO_PATH} />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm leading-tight font-semibold text-foreground">
          {pick(locale, { fa: 'بنیاد', en: 'Bonyad' })}
        </p>
        <p className="truncate text-xs leading-tight text-muted-foreground in-data-[slot=main-header-brand]:hidden">
          {pick(locale, { fa: 'پنل مدیریت فروشگاه', en: 'Commerce Panel' })}
        </p>
      </div>
    </div>
  )
}
