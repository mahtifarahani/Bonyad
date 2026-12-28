// What Bonyad changes on top of the shadcn CLI output (scripts/sync-shadcn.mjs):
// the tailwind-variants codemod, the direction-aware strings and the patches in patches/.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Button, buttonVariants } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { DirectionProvider } from '@/components/bonyad/direction'
import { Pagination } from '@/components/ui/pagination'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Sidebar, SidebarProvider, SidebarRail } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { Toggle } from '@/components/ui/toggle'
import { enUiStrings, faUiStrings } from '@/lib/ui-strings'
import { Persian } from '@/test/persian'

const uiDir = join(import.meta.dirname, '../components/ui')

describe('server components', () => {
  const srcDir = join(import.meta.dirname, '..')
  const files = ['components/ui', 'components/bonyad', 'hooks', 'lib'].flatMap(
    (dir) =>
      readdirSync(join(srcDir, dir))
        .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
        .map((file) => join(dir, file)),
  )
  const code = (file: string) => readFileSync(join(srcDir, file), 'utf8')

  it('marks every file that calls a hook or creates a context as a client component', () => {
    const unmarked = files.filter(
      (file) =>
        !/^['"]use client['"]/.test(code(file)) &&
        /\b(?:React\.)?(?:use(?!Render\b)[A-Z]\w*|createContext)(?:<[^(]*>)?\(|\bReact\.use\(/.test(
          code(file).replaceAll(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''),
        ),
    )
    expect(unmarked).toEqual([])
  })

  it('leaves Button on the server, so buttonVariants() can be called there', () => {
    expect(code('components/ui/button.tsx')).not.toContain('use client')
  })
})

describe('phone drawers', () => {
  // A phone has no hover, Drawer is a drawer already, and a carousel's content is no popup.
  const exempt = ['carousel.tsx', 'drawer.tsx', 'hover-card.tsx', 'tooltip.tsx']

  it('makes every popup a drawer on phones: a UI SDK sheet, or a popup with the grip', () => {
    const popups = readdirSync(uiDir).filter((file) =>
      /<(?:\w+Primitive\.\w*(?:Content|Viewport)|\w+ContentPrimitive)\b/.test(
        readFileSync(join(uiDir, file), 'utf8'),
      ),
    )
    // A renamed part must not leave this test with nothing to check.
    expect(popups).toEqual(
      expect.arrayContaining([
        'alert-dialog.tsx',
        'combobox.tsx',
        'context-menu.tsx',
        'dialog.tsx',
        'dropdown-menu.tsx',
        'navigation-menu.tsx',
        'popover.tsx',
        'select.tsx',
        'sheet.tsx',
      ]),
    )
    const notDrawers = popups.filter(
      (file) =>
        !exempt.includes(file) &&
        !/usePhoneDrawer\(\)|<PhoneDrawerGrip \/>|withPhoneDrawerGrip\(/.test(
          readFileSync(join(uiDir, file), 'utf8'),
        ),
    )
    expect(notDrawers).toEqual([])
  })
})

describe('tailwind-variants codemod', () => {
  it('leaves no cva or cn-package import in the generated components', () => {
    const leftovers = readdirSync(uiDir).filter((file) =>
      /class-variance-authority|from "cn"|\bcva\(/.test(
        readFileSync(join(uiDir, file), 'utf8'),
      ),
    )
    expect(leftovers).toEqual([])
  })

  it('merges a className over the variant classes (tailwind-merge semantics)', () => {
    const classes = buttonVariants({
      size: 'default',
      className: 'px-10',
    }).split(' ')
    expect(classes).toContain('px-10')
    expect(classes).not.toContain('px-4')
  })

  it('uses bg-clip-border on borderless buttons and bg-clip-padding on bordered/tinted ones', () => {
    expect(buttonVariants({ variant: 'default' }).split(' ')).toContain(
      'bg-clip-border',
    )
    expect(buttonVariants({ variant: 'secondary' }).split(' ')).toContain(
      'bg-clip-border',
    )
    expect(buttonVariants({ variant: 'ghost' }).split(' ')).toContain(
      'bg-clip-border',
    )
    expect(buttonVariants({ variant: 'outline' }).split(' ')).toContain(
      'bg-clip-padding',
    )
    expect(buttonVariants({ variant: 'destructive' }).split(' ')).toContain(
      'bg-clip-padding',
    )
    expect(
      buttonVariants({ variant: 'secondary', color: 'primary' }).split(' '),
    ).toContain('bg-clip-padding')
  })
})

describe('state className patch', () => {
  it('Button accepts a string className', () => {
    render(<Button className="w-40">ثبت</Button>)
    expect(screen.getByRole('button', { name: 'ثبت' }).className).toContain(
      'w-40',
    )
  })

  it('Button accepts a className function of its state', () => {
    render(
      <Button
        disabled
        className={(state) => (state.disabled ? 'is-off' : 'is-on')}
      >
        ثبت
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'ثبت' })
    expect(button.className).toContain('is-off')
    expect(button.className).toContain('inline-flex')
  })

  it('Toggle accepts a className function of its state', () => {
    render(
      <Toggle
        defaultPressed
        className={(state) => (state.pressed ? 'on' : 'off')}
      >
        B
      </Toggle>,
    )
    expect(screen.getByRole('button', { name: 'B' }).className).toMatch(
      /\bon\b/,
    )
  })
})

describe('calendar ref patch', () => {
  it('moves DOM focus with the arrow keys (CalendarDayButton gets its ref)', async () => {
    render(
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 11, 1)}
        selected={new Date(2026, 11, 5)}
      />,
    )
    screen.getByRole('button', { name: /December 5,/ }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /December 6,/,
    )
  })

  it('elevates the focused day cell and button above adjacent day cells', () => {
    render(
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 11, 1)}
        selected={new Date(2026, 11, 5)}
      />,
    )
    const button = screen.getByRole('button', { name: /December 5,/ })
    const cell = button.closest('td')
    expect(cell?.className).toContain('data-[focused=true]:z-20')
    expect(cell?.className).toContain('has-focus-visible:z-20')
    expect(button.className).toContain('group-data-[focused=true]/day:z-20')
    expect(button.className).toContain('focus-visible:z-20')
  })
})

// jsdom has no matchMedia (useIsMobile) or observers (Carousel).
const stubLayoutApis = () => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
  for (const name of ['ResizeObserver', 'IntersectionObserver'])
    vi.stubGlobal(
      name,
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
}
afterEach(() => {
  vi.unstubAllGlobals()
})

const inDirection = (direction: 'ltr' | 'rtl' | undefined, node: ReactNode) =>
  direction ? (
    <DirectionProvider direction={direction}>{node}</DirectionProvider>
  ) : (
    node
  )

const openDialog = (
  <Dialog open>
    <DialogContent>
      <DialogTitle>عنوان</DialogTitle>
    </DialogContent>
  </Dialog>
)

/** The English a component's source gives to a reader or a screen reader: text, and naming attributes. */
function hardCoded(source: string) {
  const code = source.replaceAll(/\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g, '')
  // `name="text"`, `name: 'text'`, or a JSX expression with quoted text in it.
  const attribute =
    /\b(?:aria-(?:label|roledescription|valuetext|description|placeholder)|title|alt|placeholder|\w*AriaLabel)["']?\s*(?:[=:]\s*(["'])(.*?)\1|=\{((?:\$\{[^}]*\}|[^}\n])*))/g
  const named = [...code.matchAll(attribute)].flatMap(
    ([, , text, expression = '']) =>
      text ??
      // `strings["Close"]`, `typeof x === "string"` and `${…}` are code; other quotes hold text.
      [
        ...expression
          .replaceAll(/\[["'][^\]]*["']\]|===? ["']\w*["']|\$\{[^}]*\}/g, '')
          .matchAll(/(["'`])(.*?)\1/g),
      ].map((quoted) => quoted[2]),
  )
  const written = [
    ...code.matchAll(/>\s*([A-Z][a-z]+(?: [A-Za-z ,.'!?-]+)?)\s*</g),
  ].map((match) => match[1])
  return [...named, ...written].filter((text) => /[A-Za-z]{2,}/.test(text))
}

describe('the strings in the components', () => {
  it("match i18n/components.fa.json, with shadcn's English as the keys", () => {
    const { strings } = JSON.parse(
      readFileSync(
        join(import.meta.dirname, '../../i18n/components.fa.json'),
        'utf8',
      ),
    )
    // The rest are the texts of Bonyad's patches and additions.
    expect(faUiStrings).toMatchObject(strings)
    for (const [key, value] of Object.entries(enUiStrings))
      expect(value).toBe(key)
  })

  it('finds English that a component writes by itself', () => {
    expect(hardCoded('<nav aria-label="breadcrumb" />')).toHaveLength(1)
    expect(hardCoded("<p title={open ? 'Hide' : text}>")).toHaveLength(1)
    expect(hardCoded('<p aria-label={`Remove ${name}`}>')).toHaveLength(1)
    expect(hardCoded('<Toaster closeButtonAriaLabel="Close" />')).toHaveLength(
      1,
    )
    expect(hardCoded('{ containerAriaLabel: "Toasts" }')).toHaveLength(1)
    expect(hardCoded('<span className="sr-only">Close</span>')).toHaveLength(1)
    expect(hardCoded('<span>\n  More pages\n</span>')).toHaveLength(1)
    expect(
      hardCoded(
        '<p aria-label={strings["Close"]} aria-hidden="true">{strings.Close}</p>',
      ),
    ).toEqual([])
  })

  it('leaves no English text in a component: it belongs in UiStrings', () => {
    const files = [uiDir, join(uiDir, '../bonyad')].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((file) => file.endsWith('.tsx') && !file.includes('.test.'))
        .map((file) => join(dir, file)),
    )
    expect(files.length).toBeGreaterThan(80)
    expect(
      files.flatMap((file) =>
        hardCoded(readFileSync(file, 'utf8')).map(
          (text) => `${file.slice(uiDir.length - 2)}: ${text}`,
        ),
      ),
    ).toEqual([])
  })

  it('name the parts that only a screen reader meets', () => {
    stubLayoutApis()
    render(
      <Persian>
        <Breadcrumb />
        <Pagination />
        <Carousel>
          <CarouselContent>
            <CarouselItem>الف</CarouselItem>
          </CarouselContent>
        </Carousel>
        <Toaster />
      </Persian>,
    )
    expect(screen.getByRole('navigation', { name: 'مسیر صفحه' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'صفحه‌بندی' })).toBeTruthy()
    expect(screen.getByRole('region', { name: /^اعلان‌ها/ })).toBeTruthy()
    expect(
      [...document.querySelectorAll('[aria-roledescription]')].map((element) =>
        element.getAttribute('aria-roledescription'),
      ),
    ).toEqual(['اسلایدشو', 'اسلاید'])
  })

  it.each([undefined, 'rtl' as const, 'ltr' as const])(
    'are English in direction %s without a LocaleProvider',
    (direction) => {
      render(inDirection(direction, openDialog))
      expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()
    },
  )

  it('follow LocaleProvider', () => {
    render(<Persian>{openDialog}</Persian>)
    expect(screen.getByRole('button', { name: 'بستن' })).toBeTruthy()
  })
})

describe('sheet-rtl patch', () => {
  const sheet = (side?: 'left' | 'right') => (
    <Sheet open>
      <SheetContent side={side}>
        <SheetTitle>عنوان</SheetTitle>
      </SheetContent>
    </Sheet>
  )
  const content = () =>
    document.querySelector<HTMLElement>(
      '[data-slot=dialog-content][data-side]',
    )!

  it.each([
    ['rtl' as const, 'left'],
    ['ltr' as const, 'right'],
  ])('opens on the inline end by default (%s: %s)', (direction, side) => {
    render(inDirection(direction, sheet()))
    expect(content().dataset.side).toBe(side)
  })

  it('keeps an explicit side, with physical borders and no mirrored slide', () => {
    render(inDirection('rtl', sheet('right')))
    expect(content().dataset.side).toBe('right')
    expect(content().className).toContain('data-[side=right]:border-l')
    expect(content().className).not.toMatch(/rtl:data-\[side=/)
  })
})

describe('sidebar-rtl patch', () => {
  const sidebar = (direction: 'ltr' | 'rtl') => {
    stubLayoutApis()
    render(
      inDirection(
        direction,
        <SidebarProvider>
          <Sidebar>
            <SidebarRail />
          </Sidebar>
        </SidebarProvider>,
      ),
    )
    return document.querySelector<HTMLElement>('[data-slot=sidebar]')!
  }

  it.each([
    ['rtl' as const, 'right'],
    ['ltr' as const, 'left'],
  ])('opens on the inline start by default (%s: %s)', (direction, side) => {
    expect(sidebar(direction).dataset.side).toBe(side)
  })

  it('keeps the rail physical: no mirrored translate or cursor', () => {
    sidebar('rtl')
    const rail = screen.getByRole('button', {
      name: 'Toggle Sidebar',
    })
    expect(rail.className).toContain('-translate-x-1/2')
    expect(rail.className).toContain('after:left-1/2')
    expect(rail.className).not.toMatch(/rtl:/)
  })
})

describe('RTL logical classes', () => {
  const srcDir = join(import.meta.dirname, '..')
  const walk = (dir: string): string[] =>
    readdirSync(join(srcDir, dir), { withFileTypes: true }).flatMap((entry) => {
      const rel = join(dir, entry.name)
      if (entry.isDirectory()) return walk(rel)
      return /\.tsx?$/.test(entry.name) && !entry.name.includes('.test.')
        ? [rel]
        : []
    })
  const files = [...walk('components/ui'), ...walk('components/bonyad')]

  const splitToken = (token: string): [string, string] => {
    let depth = 0
    let lastColon = -1
    for (let i = 0; i < token.length; i++) {
      const ch = token[i]
      if (ch === '[' || ch === '(') depth++
      else if (ch === ']' || ch === ')') depth--
      else if (ch === ':' && depth === 0) lastColon = i
    }
    return lastColon === -1
      ? ['', token]
      : [token.slice(0, lastColon), token.slice(lastColon + 1)]
  }

  const physicalPrefix =
    /^(?:-?(?:left|right|ml|mr|pl|pr|inset-l|inset-r|scroll-ml|scroll-mr|scroll-pl|scroll-pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)-|slide-(?:in-from|out-to)-(?:left|right))/
  const physicalExact =
    /^(?:border-[lr]|rounded-[lr]|rounded-[tb][lr]|text-(?:left|right)|float-(?:left|right)|clear-(?:left|right)|origin-(?:(?:top|bottom)-)?(?:left|right)|cursor-[ew]-resize|cn-rtl-flip)$/
  const physicalSideVariant =
    /(?:data-\[side=(?:left|right)\]|\[data-side=(?:left|right)\]|data-\[swipe-direction=(?:left|right)\])/

  // Physical classes that are right as they are because their element is positioned physically.
  const allowed: Record<string, Set<string>> = {
    // SidebarRail is positioned physically from `data-[side=left|right]` (sidebar-rtl.patch).
    'components/ui/sidebar.tsx': new Set([
      'after:left-1/2',
      '-translate-x-1/2',
      'group-data-[collapsible=offcanvas]:translate-x-0',
    ]),
    // ImageCropperHandle is positioned with physical `left: px(...)` by UI SDK.
    'components/bonyad/image-cropper.tsx': new Set(['-translate-x-1/2']),
  }

  // Matches quoted string literals and static template chunks (skipping comments).
  const stringLiterals = (code: string) => {
    const stripped = code
      .replaceAll(/\/\*[\s\S]*?\*\//g, '')
      .replaceAll(/(^|[^:\\])\/\/.*/g, '$1')
    const strings: string[] = []
    for (const match of stripped.matchAll(
      /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g,
    )) {
      const raw = match[0].slice(1, -1).replaceAll(/\$\{[^}]*\}/g, ' ')
      strings.push(raw)
    }
    return strings
  }

  const findPhysicalViolations = (file: string, code: string) => {
    const violations: string[] = []
    for (const literal of stringLiterals(code)) {
      const tokens = literal.split(/\s+/).filter(Boolean)
      const tokenSet = new Set(tokens)
      for (const token of tokens) {
        if (allowed[file]?.has(token)) continue
        const [variant, util] = splitToken(token)
        if (
          /(?:^|:)(?:rtl|ltr)(?:$|:)/.test(variant) ||
          physicalSideVariant.test(variant)
        )
          continue

        if (physicalPrefix.test(util) || physicalExact.test(util)) {
          violations.push(`${file}: ${token}`)
          continue
        }

        if (/^-?translate-x-/.test(util)) {
          const flipped = util.startsWith('-') ? util.slice(1) : `-${util}`
          const mirrored = variant
            ? `rtl:${variant}:${flipped}`
            : `rtl:${flipped}`
          if (!tokenSet.has(mirrored)) {
            violations.push(`${file}: ${token} (missing ${mirrored})`)
          }
        }
      }
    }
    return violations
  }

  it('has no unguarded physical direction classes in generated or hand-written components', () => {
    const violations = files.flatMap((file) =>
      findPhysicalViolations(file, readFileSync(join(srcDir, file), 'utf8')),
    )
    expect(violations).toEqual([])
  })

  it('catches physical classes and unmirrored horizontal translates', () => {
    expect(
      findPhysicalViolations(
        'test.tsx',
        `const cls = "right-3 ml-2 text-left border-r -translate-x-px data-[side=left]:border-r rtl:translate-x-2"`,
      ),
    ).toEqual([
      'test.tsx: right-3',
      'test.tsx: ml-2',
      'test.tsx: text-left',
      'test.tsx: border-r',
      'test.tsx: -translate-x-px (missing rtl:translate-x-px)',
    ])
  })
})

describe('calendar-direction patch', () => {
  it('moves to the next day with ArrowLeft in RTL', async () => {
    render(
      inDirection(
        'rtl',
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 11, 1)}
          selected={new Date(2026, 11, 5)}
        />,
      ),
    )
    screen.getByRole('button', { name: /December 5,/ }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /December 6,/,
    )
  })
})

describe('carousel-direction patch', () => {
  const carousel = (orientation: 'horizontal' | 'vertical') => {
    stubLayoutApis()
    render(
      inDirection(
        'rtl',
        <Carousel orientation={orientation}>
          <CarouselContent>
            <CarouselItem>۱</CarouselItem>
            <CarouselItem>۲</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>,
      ),
    )
  }
  const icon = (name: string) =>
    screen.getByRole('button', { name }).querySelector('svg')!

  it('mirrors the chevrons in a horizontal RTL carousel', () => {
    carousel('horizontal')
    expect(icon('Previous slide').getAttribute('class')).toContain(
      'rtl:rotate-180',
    )
    expect(icon('Next slide').getAttribute('class')).toContain('rtl:rotate-180')
  })

  it('names a slide in the digits of the app, not in English', async () => {
    stubLayoutApis()
    render(
      <Persian>
        <Carousel>
          <CarouselContent>
            <CarouselItem>الف</CarouselItem>
            <CarouselItem>ب</CarouselItem>
          </CarouselContent>
        </Carousel>
      </Persian>,
    )
    const slides = document.querySelectorAll('[data-slot=carousel-item]')
    await waitFor(() =>
      expect(
        [...slides].map((slide) => slide.getAttribute('aria-label')),
      ).toEqual(['۱', '۲']),
    )
  })

  it('does not mirror the chevrons in a vertical carousel', () => {
    carousel('vertical')
    expect(icon('Previous slide').getAttribute('class')).not.toContain(
      'rtl:rotate-180',
    )
  })
})

describe('command-dialog-title.patch', () => {
  it('has no hidden heading in the page while the dialog is closed, and a named dialog when open', () => {
    const { rerender } = render(<CommandDialog title="Go to">x</CommandDialog>)
    expect(document.querySelector('h2')).toBeNull()
    rerender(
      <CommandDialog open title="Go to">
        x
      </CommandDialog>,
    )
    // jsdom does not open native popovers. Verify the actual dialog's title reference.
    const dialog = screen.getByRole('dialog', { hidden: true })
    const title = document.getElementById(
      dialog.getAttribute('aria-labelledby')!,
    )
    expect(title?.textContent).toBe('Go to')
    expect(dialog.contains(title)).toBe(true)
  })
})

describe('names for screen readers', () => {
  it('says the number of commands in the page’s language, outside the listbox', async () => {
    render(
      <Persian>
        <Command>
          <CommandInput aria-label="فرمان" />
          <CommandList>
            <CommandEmpty>چیزی نیست</CommandEmpty>
            <CommandItem value="orders">سفارش‌ها</CommandItem>
          </CommandList>
        </Command>
      </Persian>,
    )
    const list = screen.getByRole('listbox')
    const status = screen.getByRole('status')
    expect(list.contains(status)).toBe(false)
    await userEvent.type(screen.getByRole('combobox'), 'ض')
    await waitFor(() => expect(status.textContent).toBe('موردی پیدا نشد'))
    expect(list.textContent).toContain('چیزی نیست')
  })

  it('has the number of the day in its name, and week numbers as row headers', () => {
    render(
      <Calendar mode="single" month={new Date(2026, 11, 1)} showWeekNumber />,
    )
    const day = screen.getByRole('button', { name: /December 29, 2026/ })
    expect(day.textContent).toBe('29')
    const week = screen.getAllByRole('rowheader')[0]!
    expect(week.tagName).toBe('TH')
    expect(week.hasAttribute('week')).toBe(false)
  })
})
