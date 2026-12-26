import { Button, buttonVariants } from '@bonyad/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@bonyad/ui/item'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@bonyad/ui/sheet'
import { IconBrandGithub, IconCode, IconCompass } from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import { pick, useDemoLocale } from '../../i18n'
import type { ToolbarSheetProps } from '../PanelToolbar/types'
import { GUIDE_STEPS, REPOSITORY_URL, sourceUrl } from './content'

/** The visitor's guide: what is worth trying in this demo, and where its code is. */
export function DemoGuide({ open, onOpenChange }: ToolbarSheetProps) {
  const { locale } = useDemoLocale()
  const label = pick(locale, { fa: 'راهنمای دمو', en: 'Demo guide' })

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-9 gap-1.5 px-0 max-md:hidden lg:w-auto lg:px-2.5"
            title={label}
          />
        }
      >
        <IconCompass className="size-4 shrink-0" aria-hidden />
        <span className="sr-only text-xs font-medium lg:not-sr-only">
          {label}
        </span>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{label}</SheetTitle>
          <SheetDescription>
            {pick(locale, {
              fa: 'یک فروشگاه ساختگی، ساخته‌شده با بنیاد. هر کاری بکنید فقط در همین برگهٔ مرورگر می‌ماند و با بارگذاری دوبارهٔ صفحه به حالت اول برمی‌گردد.',
              en: 'A made-up shop, built with Bonyad. What you change stays in this browser tab, and reloading the page brings the first data back.',
            })}
          </SheetDescription>
        </SheetHeader>
        <ItemGroup role="presentation" className="gap-2 px-4">
          {GUIDE_STEPS.map((step) => {
            const title = pick(locale, step.title)
            return (
              <Item key={step.to} variant="outline" size="sm">
                <ItemContent>
                  <ItemTitle>
                    <Link
                      to={step.to}
                      className="text-primary underline-offset-4 hover:underline"
                      onClick={() => onOpenChange(false)}
                    >
                      {title}
                    </Link>
                  </ItemTitle>
                  <ItemDescription className="line-clamp-none">
                    {pick(locale, step.text)}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <a
                    href={sourceUrl(step.source)}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({
                      variant: 'ghost',
                      size: 'icon-sm',
                    })}
                    title={pick(locale, { fa: 'دیدن کد', en: 'View code' })}
                    aria-label={pick(locale, {
                      fa: `دیدن کد: ${title}`,
                      en: `View code: ${title}`,
                    })}
                  >
                    <IconCode aria-hidden />
                  </a>
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
        <SheetFooter>
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'outline' })}
          >
            <IconBrandGithub data-icon="inline-start" aria-hidden />
            {pick(locale, { fa: 'بنیاد در گیت‌هاب', en: 'Bonyad on GitHub' })}
          </a>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
