import { describe, expect, it } from 'vitest'

import {
  classText,
  closestSubpath,
  lintUiSource,
  stripComments,
  stripCssComments,
} from './lint.js'

const valid = new Set(['button', 'dialog', 'direction', 'date-picker'])
const lint = (
  source: string,
  options: Parameters<typeof lintUiSource>[2] = {},
  file = 'src/App.tsx',
) => lintUiSource(file, source, { validComponents: valid, ...options })
const checks = (source: string, options?: Parameters<typeof lintUiSource>[2]) =>
  lint(source, options).map((i) => `${i.level}:${i.check}:${i.line}`)

describe('stripComments', () => {
  it('blanks comments and keeps offsets, strings, templates and regexes', () => {
    const source = [
      "const a = 'http://x' // bg-red-500",
      '/* ml-2',
      '   text-left */ const b = `${c /* zq */} // not a comment`',
      'const r = /\\/\\/ [\'"]/g // gone',
    ].join('\n')
    const out = stripComments(source)
    expect(out).toHaveLength(source.length)
    expect(out.split('\n')).toHaveLength(4)
    expect(out).not.toMatch(/bg-red-500|ml-2|text-left|gone|zq/)
    expect(out).toContain("'http://x'")
    expect(out).toContain('// not a comment`')
    expect(out).toContain('/\\/\\/ [\'"]/g')
  })

  it('blanks CSS comments', () => {
    const out = stripCssComments("/* @import 'tailwindcss'; */\n@import 'x';")
    expect(out).not.toContain('tailwindcss')
    expect(out).toContain("\n@import 'x';")
  })
})

describe('lintUiSource', () => {
  it('ignores commented-out code', () => {
    expect(
      lint(
        '// import { Button } from \'@bonyad/ui\'\n/* <div className="bg-red-500 ml-2" /> */\nexport {}',
      ),
    ).toEqual([])
  })

  it('checks @bonyad/ui imports with a line and a fix', () => {
    const issues = lint(
      [
        "import { Button } from '@bonyad/ui'",
        "import { X } from '@bonyad/ui/src/components/ui/button'",
        "import { Dialog } from '@bonyad/ui/dialgo'",
        "import { formatDate } from '@bonyad/ui/lib/persian'",
        "import { localeDirection } from '@bonyad/ui/lib/locale'",
        "import '@bonyad/ui/styles.css'",
        "import { DatePicker } from '@bonyad/ui/date-picker'",
        "const Lazy = import('@bonyad/ui/nothing-like-this-at-all')",
      ].join('\n'),
    )
    expect(issues.map((i) => [i.check, i.line])).toEqual([
      ['imports', 1],
      ['imports', 2],
      ['imports', 3],
      ['imports', 8],
    ])
    expect(issues[0]!.message).toContain("'@bonyad/ui/<name>'")
    expect(issues[2]!.fix).toBe('Did you mean @bonyad/ui/dialog?')
    expect(issues[3]!.fix).toContain('ui_find_component')
  })

  it('skips the subpath check without validComponents', () => {
    expect(
      lintUiSource('a.tsx', "import { A } from '@bonyad/ui/whatever'"),
    ).toEqual([])
  })

  it('reports asChild only where @bonyad/ui is used', () => {
    const issues = lint(
      "import { Button } from '@bonyad/ui/button'\nexport const A = () => <Button asChild><a /></Button>",
    )
    expect(issues).toEqual([
      expect.objectContaining({
        level: 'error',
        check: 'as-child',
        line: 2,
        fix: expect.stringContaining('render={<Link ... />}'),
      }),
    ])
    expect(lint('export const A = () => <Slot asChild />')).toEqual([])
  })

  it('reports a trigger whose text its rendered button hides', () => {
    const trigger = (jsx: string) =>
      lint(
        `import { Button } from '@bonyad/ui/button'\nimport { PopoverTrigger } from '@bonyad/ui/popover'\nexport const A = () => ${jsx}`,
      ).filter(({ check }) => check === 'parts')
    expect(
      trigger(
        '<PopoverTrigger render={<Button><Icon /></Button>}>Filters</PopoverTrigger>',
      ),
    ).toEqual([
      expect.objectContaining({
        line: 3,
        message: expect.stringContaining("only the <Button>'s is shown"),
      }),
    ])
    for (const fine of [
      '<PopoverTrigger render={<Button variant="outline" />}>Filters</PopoverTrigger>',
      '<PopoverTrigger render={<Button><Icon /> Filters</Button>} />',
      '<PopoverTrigger render={<Button>Filters</Button>}></PopoverTrigger>',
      '<PopoverTrigger render={(props) => <Button {...props}>A</Button>}>B</PopoverTrigger>',
    ])
      expect(trigger(fine)).toEqual([])
  })

  it('reports lucide-react and class helpers', () => {
    expect(
      checks(
        "import { Plus } from 'lucide-react'\nimport { cva } from 'class-variance-authority'\nimport { cn } from '@/lib/utils'",
      ),
    ).toEqual(['error:icons:1', 'warn:class-utils:2', 'warn:class-utils:3'])
    expect(lint("import clsx from 'clsx'", { isCopiedUi: true })).toEqual([])
  })

  it('reports physical classes with the logical replacement', () => {
    const issues = lint(
      'export const A = () => <div className="ml-2 -mr-1 pr-4 border-l-2 rounded-r-md text-left right-0" />',
    )
    expect(issues.map((i) => i.fix?.split(' ')[1])).toEqual([
      'ms-2',
      '-me-1',
      'pe-4',
      'border-s-2',
      'rounded-e-md',
      'text-start',
      'end-0',
    ])
    expect(issues.every((i) => i.level === 'warn' && i.check === 'rtl')).toBe(
      true,
    )
    expect(
      lint('<div className="ms-2 pe-4 start-0 text-start border-s" />'),
    ).toEqual([])
  })

  it('reports physical classes only where classes are written', () => {
    const rtl = (source: string, file?: string) =>
      lintUiSource(file ?? 'src/App.tsx', source)
        .filter((i) => i.check === 'rtl')
        .map((i) => `${i.line}:${i.message.match(/'([^']+)'/)?.[1]}`)
    // Copy, labels, messages, URLs, object keys and comments are not classes.
    expect(
      rtl(
        [
          '<p>Use ml-2 or text-left in old code; prefer ms-2.</p>',
          '<Field label="pr-4 padding" description="border-l-2 is physical" />',
          "throw new Error('left-0 is not allowed')",
          "const docs = 'https://example.com/docs/ml-2'",
          "const hints = { 'text-right': 'align end', 'mr-2': 'gap' }",
          "toast('Moved rounded-r-md to the right-0 column')",
          '// className="ml-2"',
          '/* cn("pl-4") */',
          '<code>{`<div className="ml-4" />`}</code>',
          "const align = { textAlign: 'left' }",
        ].join('\n'),
      ),
    ).toEqual([])
    // Every styling context still reports, with the right line.
    expect(
      rtl(
        [
          '<div className="ml-2" />',
          "<div className={'pr-4'} />",
          "<div className={cn('pl-2', active && 'mr-1', { 'text-left': x })} />",
          '<div className={`left-0 ${open ? "right-0" : ""}`} />',
          "const button = tv({ base: 'rounded-l-md', variants: { side: { a: 'border-r' } } })",
          '<svg class="-ml-1" />',
          "<Popover contentClassName='scroll-ml-2' />",
          "const rowClasses = open\n  ? 'border-l-2'\n  : 'pl-3'",
          "const item = { className: 'rounded-tl-lg' }",
          '<div\n  className="flex\n    mr-auto"\n/>',
          "const x = clsx('pr-px')",
        ].join('\n'),
      ),
    ).toEqual([
      '1:ml-2',
      '2:pr-4',
      '3:pl-2',
      '3:mr-1',
      '3:text-left',
      '4:left-0',
      '4:right-0',
      '5:rounded-l-md',
      '5:border-r',
      '6:-ml-1',
      '7:scroll-ml-2',
      '9:border-l-2',
      '10:pl-3',
      '11:rounded-tl-lg',
      '14:mr-auto',
      '16:pr-px',
    ])
    // A value without semicolons ends at its line: the next statement is not a class.
    expect(
      rtl("const iconClass = 'size-4'\nconst message = 'ml-2 is physical'"),
    ).toEqual([])
    // An apostrophe in copy does not hide the class after it.
    expect(rtl(`<p>Don't wait <span className="ml-2">!</span></p>`)).toEqual([
      '1:ml-2',
    ])
  })

  it('keeps offsets in classText', () => {
    const source = '<p title="ml-2">ml-2</p>\n<b className="ml-2" />'
    const text = classText(source)
    expect(text).toHaveLength(source.length)
    expect(text.indexOf('ml-2')).toBe(source.lastIndexOf('ml-2'))
  })

  it('reports colours only in code, palette classes and status tokens', () => {
    expect(
      checks(
        [
          '<div className="bg-[#ff9800]" />',
          "<div style={{ color: 'rgba(0,0,0,.2)' }} />",
          '<div className="text-emerald-600 bg-danger" />',
          '<a href="#top">#123 order</a>',
          '<div style={{ fill: \'hsl(var(--chart-1))\' }} className="bg-primary text-success bg-warning/10 text-info-foreground" />',
        ].join('\n'),
      ),
    ).toEqual(['warn:theme:1', 'warn:theme:2', 'warn:theme:3', 'warn:theme:3'])
  })

  it('makes rtl and theme errors in strict mode', () => {
    expect(
      checks('<div className="ml-2 bg-red-500" />', { strictColours: true }),
    ).toEqual(['error:rtl:1', 'error:theme:1'])
  })

  it('reports Latin digits inside Persian text when asked', () => {
    const digits = (source: string) =>
      lintUiSource('src/a.tsx', source, { persianDigits: true })
        .filter((issue) => issue.check === 'digits')
        .map((issue) => `${issue.line}: ${issue.message}`)
    expect(
      digits(
        [
          "const a = 'آپارتمان 65 متری'",
          'const b = <p>65 متری</p>',
          "const c = { label: 'ساعت 13:30' }",
          'const d = `${name}، حداقل 3 حرف`',
        ].join('\n'),
      ),
    ).toEqual([
      "1: Latin digits in Persian text: '65'.",
      "2: Latin digits in Persian text: '65'.",
      "3: Latin digits in Persian text: '13:30'.",
      "4: Latin digits in Persian text: '3'.",
    ])
    // Persian digits, codes, Latin names, converted text, comments, plain values.
    expect(
      digits(
        [
          "const a = '۶۵ متری'",
          "const b = 'سفارش ORD-1405 ثبت شد'",
          "const c = 'نسخهٔ v2 و Windows 11 نصب شد'",
          "const d = toPersianDigits('65 متری')",
          "const d2 = formatDigits('65 متری')",
          '// 65 متری',
          "const e = { size: 65, unit: 'متر' }",
          "const f = 'mt-4 px-2'",
        ].join('\n'),
      ),
    ).toEqual([])
    expect(lintUiSource('src/a.tsx', "const a = '65 متری'")).toEqual([])
  })

  it('flags a CardTitle that turns grey from a muted wrapper', () => {
    const ui = "import { Button } from '@bonyad/ui/button'\n"
    expect(
      checks(
        `${ui}const a = (
  <div className="flex gap-2 text-muted-foreground">
    <div><IconBox /></div>
    <CardTitle>سفارش‌ها</CardTitle>
  </div>
)`,
      ),
    ).toEqual(['warn:theme:5'])
    // The icon alone is muted, a sibling is, or the title says its own colour.
    expect(
      checks(
        `${ui}const a = (
  <div>
    <p className="text-muted-foreground">متن</p>
    <CardTitle><IconBox className="text-muted-foreground" />سفارش‌ها</CardTitle>
    <div className="text-muted-foreground">
      <CardTitle className="text-card-foreground">کالاها</CardTitle>
    </div>
  </div>
)`,
      ),
    ).toEqual([])
  })

  it('reports a phone or an ID shown as the server gives it', () => {
    const digits = (source: string) =>
      lintUiSource('src/a.tsx', source, { persianDigits: true })
        .filter((issue) => issue.check === 'digits')
        .map(({ message }) => /: (\S+) is shown/.exec(message)?.[1])
    expect(
      digits(
        'const a = `${patient.phone} — کد ملی ${patient.nationalId}`\nconst b = <p>موبایل: {row.original.guardian_phone}</p>',
      ),
    ).toEqual([
      'patient.phone',
      'patient.nationalId',
      'row.original.guardian_phone',
    ])
    expect(
      digits(
        [
          'const a = `کد ملی ${toPersianDigits(patient.nationalId)}`',
          'const b = `موبایل ${phone}`',
          'const c = `tel:${patient.phone}`',
          'const d = `مدل ${item.phoneModel}`',
          'const e = `${p.name} — ${p.phone}`',
        ].join('\n'),
      ),
    ).toEqual([])
  })

  it('flags a part inside another overlay, or a radio item without its group', () => {
    const names =
      'Dialog, DialogContent, DialogTitle, DialogClose, SheetContent, SheetTitle, AlertDialogContent, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose, PopoverContent, PopoverTitle, DropdownMenuContent, DropdownMenuGroup, DropdownMenuRadioGroup, DropdownMenuRadioItem'
    const fixes = (jsx: string, imports = names) =>
      lintUiSource(
        'src/a.tsx',
        `import { ${imports} } from '@bonyad/ui/dialog'\nconst a = (\n${jsx}\n)`,
      )
        .filter(({ check }) => check === 'parts')
        .map(({ fix }) => /<(\w+)/.exec(fix!)?.[1])
    for (const [jsx, right] of [
      [
        '<DrawerContent><DrawerHeader><DialogTitle>a</DialogTitle></DrawerHeader></DrawerContent>',
        'DrawerTitle',
      ],
      [
        '<SheetContent><Form form={form}><DrawerClose /></Form></SheetContent>',
        'SheetClose',
      ],
      [
        '<AlertDialogContent>{ok && <DialogClose>a</DialogClose>}</AlertDialogContent>',
        'AlertDialogCancel',
      ],
      [
        '<DialogContent><PopoverTitle>a</PopoverTitle></DialogContent>',
        'DialogTitle',
      ],
      [
        '<DropdownMenuContent><DropdownMenuGroup>{l.map((a) => <DropdownMenuRadioItem value={a} />)}</DropdownMenuGroup></DropdownMenuContent>',
        'DropdownMenuRadioGroup',
      ],
    ] as const)
      expect(fixes(jsx)).toEqual([right])
    for (const jsx of [
      // One primitive, the right one further out, a prop, the app's own component, no parent here.
      '<SheetContent><DialogTitle>a</DialogTitle></SheetContent>',
      '<DialogContent><DrawerContent><DialogClose /></DrawerContent></DialogContent>',
      '<DrawerContent><Shell title={<DialogTitle>a</DialogTitle>} /></DrawerContent>',
      '<DrawerContent><MyDialog><DialogTitle>a</DialogTitle></MyDialog></DrawerContent>',
      '<PopoverContent><DialogClose /></PopoverContent>',
      '<div><DrawerContent /><DialogTitle>a</DialogTitle></div>',
      '<DropdownMenuContent><DropdownMenuRadioGroup><DropdownMenuRadioItem value="a" /></DropdownMenuRadioGroup></DropdownMenuContent>',
      '<DropdownMenuRadioItem value="a" />',
    ])
      expect(fixes(jsx)).toEqual([])
    // The app's own part of the same name.
    expect(
      fixes('<DrawerContent><DialogTitle /></DrawerContent>', 'DrawerContent'),
    ).toEqual([])
  })

  it('flags an icon-only button without a name', () => {
    const lines = (jsx: string) =>
      checks(
        `import { Button } from '@bonyad/ui/button'\nconst a = (\n${jsx}\n)`,
      )
    const nameless = [
      '<Button size="icon"><IconX /></Button>',
      '<Button size="icon-sm" className="[&>svg]:size-4" onClick={() => remove(item.id)}><IconX aria-hidden /></Button>',
      '<button type="button" onClick={close}><svg viewBox="0 0 8 8"><path d="M0 0" /></svg></button>',
      '<Button size="icon" render={<Link to="/a/$id" params={{ id: row.id }} />}><IconEye /></Button>',
      '<DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}><IconDots /></DropdownMenuTrigger>',
      '<Button size="icon">{open ? <IconX /> : <IconMenu />}</Button>',
      '<InputGroupButton size="icon-xs"><IconSearch /></InputGroupButton>',
      // No text on a phone, where a tooltip would only describe it.
      '<Button><IconPlus /><span className="hidden sm:inline">New</span></Button>',
      '<Button><IconPlus /><span className="ms-1 max-sm:hidden">{t.create}</span></Button>',
      '<Tooltip><TooltipTrigger render={<Button />}><IconX /><span className="hidden md:inline">Close</span></TooltipTrigger><TooltipContent>Close</TooltipContent></Tooltip>',
    ]
    for (const jsx of nameless) expect(lines(jsx)).toEqual(['warn:a11y:3'])

    const fine = [
      '<Button size="icon" aria-label="بستن"><IconX /></Button>',
      '<Button size="icon" title={t.close}><IconX /></Button>',
      '<Button size="icon"><IconX /><span className="sr-only">Close</span></Button>',
      '<Button size="icon"><IconX aria-label="Close" /></Button>',
      '<Button size="icon"><IconX />{label}</Button>',
      '<Button size="icon">{open ? <IconX /> : label}</Button>',
      '<Button><IconPlus /> New</Button>',
      '<Button><IconPlus /><span className="hidden sm:inline">New order</span><span className="sm:hidden">New</span></Button>',
      '<Button><IconPlus /><span className="overflow-hidden">New</span></Button>',
      '<Button aria-label="New"><IconPlus /><span className="hidden sm:inline">New</span></Button>',
      '<Button size="icon" {...props}><IconX /></Button>',
      '<Button size="icon" id="find"><IconSearch /></Button>',
      '<Button size="icon" render={<Link to="/a" aria-label="Open" />}><IconEye /></Button>',
      '<DialogTrigger render={<Button size="icon" aria-label="Edit" />}><IconPencil /></DialogTrigger>',
      '<Tooltip><TooltipTrigger render={<Button size="icon" />}><IconX /></TooltipTrigger><TooltipContent>Close</TooltipContent></Tooltip>',
      // They name themselves.
      '<RowAction label="Edit" size="icon"><IconPencil /></RowAction>',
      '<ConfirmButton size="icon" tooltip="Delete"><IconTrash /></ConfirmButton>',
      '<SidebarTrigger><IconMenu /></SidebarTrigger>',
      '<ThemeToggle size="icon-sm" />',
    ]
    for (const jsx of fine) expect(lines(jsx)).toEqual([])
  })

  it('ignores non-code files', () => {
    expect(lint('bg-red-500', {}, 'README.md')).toEqual([])
  })
})

describe('closestSubpath', () => {
  it('finds typos and prefixes, and nothing for unrelated names', () => {
    expect(closestSubpath('buton', valid)).toBe('button')
    expect(closestSubpath('datepicker', valid)).toBe('date-picker')
    expect(closestSubpath('zzzzzzzzzz', valid)).toBeUndefined()
  })
})

it('warns about dense status tints and redundant table cards', () => {
  const issues = lint(`<div className={cn("bg-card p-4")}>
    <div className="hover:bg-warning/60" />
    <table.DataTable />
  </div>`)
  expect(issues).toMatchObject([
    {
      level: 'warn',
      check: 'status-tint',
      line: 2,
      fix: expect.stringContaining('tone-warning bg-tone-soft'),
    },
    { level: 'warn', check: 'table-card', line: 3 },
  ])
  expect(checks('<Card><DataTable /></Card>')).toEqual(['warn:table-card:1'])
  expect(
    checks(`<><div className="bg-card"><div /></div>
    <table.DataTable /><Card><table.DataTableToolbar /></Card>
    <div className="bg-warning/10 tone-info bg-tone-soft/16">bg-info/60</div></>`),
  ).toEqual([])
})
