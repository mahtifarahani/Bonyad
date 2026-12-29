import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { beforeAll, describe, expect, it } from 'vitest'

import { createServer } from './server.js'

const client = new Client({ name: 'test', version: '0.0.0' })

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  await createServer().connect(serverSide)
  await client.connect(clientSide)
})

const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args })
  return {
    text: (result.content as { text: string }[])[0].text,
    isError: Boolean(result.isError),
    structuredContent: result.structuredContent as
      | Record<string, unknown>
      | undefined,
  }
}

/** The arguments of the "Next:" call an answer ends with. */
const nextCall = (text: string) =>
  JSON.parse(
    [...text.matchAll(/Next: \w+\((\{.*?\})\)/g)].at(-1)![1]!,
  ) as Record<string, unknown>

describe('@bonyad/ui-mcp', () => {
  it('lists its read-only tools and sharp instructions', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name).sort()).toEqual([
      'ui_doctor',
      'ui_find_component',
      'ui_get_component',
      'ui_list_components',
    ])
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true)
    const instructions = client.getInstructions() ?? ''
    expect(instructions).toContain('ui_find_component')
    expect(instructions).toContain('needs: [')
    expect(instructions).toContain('names: [')
    expect(instructions).toContain('asChild')
    expect(instructions).toContain('render')
    expect(instructions).toContain('@bonyad/ravand-mcp')
    expect(instructions).toContain('LocaleProvider')
    expect(instructions).toContain('useLocale()')
    expect(instructions).not.toContain('bilingual')
    // The app setup: stylesheet, direction and locale apart.
    for (const part of [
      '@import "@bonyad/ui/styles.css";',
      "import './index.css'",
      '<html lang="fa" dir="rtl">',
      '<DirectionProvider direction="rtl">',
      '<LocaleProvider locale="fa-IR">',
      '<RavandProvider locale="…">',
    ])
      expect(instructions).toContain(part)
    // The hex written in the instructions is the theme's.
    const theme = (await call('ui_get_component', { name: 'theme' })).text
    const colours = [...instructions.matchAll(/^ +- (\w+) (#[0-9a-f]{6}):/gm)]
    expect(colours.map(([, name]) => name)).toEqual([
      'primary',
      'success',
      'warning',
      'info',
      'secondary',
      'destructive',
    ])
    for (const [, name, hex] of colours)
      expect(theme).toMatch(
        new RegExp(`\\| \`${name}\` \\|.*\\| \`${hex}\` \\|`),
      )
  })

  it('lists components by kind, category and optional rules', async () => {
    const all = await call('ui_list_components')
    expect(all.text).toContain('- button (shadcn)')
    expect(all.text).toContain('- date-picker (addition)')
    expect(all.text).not.toContain('## Rules')

    const withRules = await call('ui_list_components', { includeRules: true })
    expect(withRules.text).toContain('## Rules')
    expect(withRules.text).toContain('LocaleProvider')
    expect(withRules.text).toContain('DirectionProvider')
    expect(withRules.text).toContain('## Bonyad additions')
    expect(withRules.text).toContain('- locale (addition)')
    expect(withRules.text).toContain('- lib-locale:')

    const additions = await call('ui_list_components', { kind: 'addition' })
    expect(additions.text).not.toContain('- button (shadcn)')

    const overlays = await call('ui_list_components', {
      category: 'Overlays & Dialogs',
    })
    expect(overlays.text).toContain('## Overlays & Dialogs')
    expect(overlays.text).toContain('- dialog (shadcn)')
    expect(overlays.text).not.toContain('- button (shadcn)')
  })

  it('gets a component by name, PascalCase, export, helper name, or batch', async () => {
    const buttonCompact = await call('ui_get_component', { name: 'button' })
    expect(buttonCompact.text).toContain("from '@bonyad/ui/button'")
    expect(buttonCompact.text).not.toContain('ExampleWrapper')

    const buttonExamples = await call('ui_get_component', {
      name: 'button',
      detail: 'examples',
    })
    expect(buttonExamples.text.length).toBeGreaterThan(
      buttonCompact.text.length,
    )
    expect(buttonExamples.text).toContain('Button')

    const buttonFull = await call('ui_get_component', {
      name: 'button',
      detail: 'full',
    })
    expect(buttonFull.text).toContain("from '@bonyad/ui/button'")
    expect(buttonFull.text.length).toBeGreaterThan(buttonCompact.text.length)

    expect(
      (await call('ui_get_component', { name: 'DatePicker' })).text,
    ).toContain('# Date Picker')
    expect(
      (await call('ui_get_component', { name: 'CardHeader' })).text,
    ).toContain('# Card')
    expect(
      (await call('ui_get_component', { name: 'LocaleProvider' })).text,
    ).toContain('# Locale')
    expect(
      (await call('ui_get_component', { name: 'useLocale' })).text,
    ).toContain('### useLocale')
    expect(
      (await call('ui_get_component', { name: 'createFormatters' })).text,
    ).toContain('# Locale helpers')
    expect(
      (await call('ui_get_component', { name: 'lib/locale' })).text,
    ).toContain('localeDirection')
    expect(
      (await call('ui_get_component', { name: 'persian' })).text,
    ).toContain('formatMoney')
    expect(
      (await call('ui_get_component', { name: 'formatMoney' })).text,
    ).toContain('# Persian helpers')
    expect(
      (await call('ui_get_component', { name: 'toPersianDigits' })).text,
    ).toContain('# Persian helpers')
    expect((await call('ui_get_component', { name: 'theme' })).text).toContain(
      '# Theme',
    )

    const batch = await call('ui_get_component', {
      names: ['button', 'date-picker', 'formatDate'],
    })
    expect(batch.isError).toBe(false)
    expect(batch.text).toContain('# Button')
    expect(batch.text).toContain('# Date Picker')
    expect(batch.text).toContain('# Persian helpers')

    const partial = await call('ui_get_component', {
      names: ['button', 'datepickr'],
    })
    expect(partial.isError).toBe(false)
    expect(partial.text).toContain('# Button')
    expect(partial.text).toContain('## Not found')
    expect(partial.text).toContain('date-picker')

    const missing = await call('ui_get_component', { name: 'datepickr' })
    expect(missing.isError).toBe(true)
    expect(missing.text).toContain('Did you mean:')
    expect(missing.text).toContain('date-picker')

    const empty = await call('ui_get_component', {})
    expect(empty.isError).toBe(true)
  })

  it('finds components and helpers for single and batched needs with structuredContent', async () => {
    const found = await call('ui_find_component', {
      need: 'مبلغ سفارش به تومان',
    })
    expect(found.text.split('\n')[0]).toContain('money-input')
    expect(found.structuredContent).toBeDefined()
    const singleResults = found.structuredContent?.results as {
      need: string
      matches: { name: string; kind: string }[]
    }[]
    expect(singleResults).toHaveLength(1)
    expect(singleResults[0]!.matches[0]!.name).toBe('money-input')

    const batched = await call('ui_find_component', {
      needs: ['datepickr', 'dark mode', 'formatMoney'],
      limit: 3,
    })
    expect(batched.isError).toBe(false)
    const batchResults = batched.structuredContent?.results as {
      need: string
      matches: { name: string; kind: string }[]
    }[]
    expect(batchResults).toHaveLength(3)
    expect(batchResults[0]!.matches[0]!.name).toBe('date-picker')
    expect(batchResults[1]!.matches[0]!.name).toBe('theme')
    expect(batchResults[2]!.matches[0]!.name).toBe('persian')

    const empty = await call('ui_find_component', {})
    expect(empty.isError).toBe(true)
  })

  it('says when there is no such component and names the building blocks', async () => {
    const board = await call('ui_find_component', {
      needs: ['kanban board'],
    })
    expect(board.text).toContain(
      'There is no kanban board component in @bonyad/ui. Nearest building blocks: card, badge, scroll-area.',
    )
    expect(board.text).not.toContain('theme')
    expect(board.structuredContent?.results).toEqual([
      {
        need: 'kanban board',
        matches: [],
        missing: {
          name: 'kanban board',
          buildingBlocks: [
            { name: 'card', importPath: '@bonyad/ui/card' },
            { name: 'badge', importPath: '@bonyad/ui/badge' },
            { name: 'scroll-area', importPath: '@bonyad/ui/scroll-area' },
          ],
          note: 'Dragging cards needs a drag-and-drop library.',
        },
      },
    ])

    const typo = await call('ui_find_component', { need: 'datepickr' })
    expect(typo.text).toContain('Not sure about "datepickr"')
    const nothing = await call('ui_find_component', { need: 'zebra' })
    expect(nothing.text).toContain('Nothing in @bonyad/ui matches "zebra"')
    expect(nothing.text).toContain('ui_list_components')

    const cn = await call('ui_get_component', { name: 'cn' })
    expect(cn.text).toContain("import { cn } from 'tailwind-variants'")

    const got = await call('ui_get_component', { name: 'KanbanBoard' })
    expect(got.isError).toBe(true)
    expect(got.text).toContain('card, badge, scroll-area')
    expect(got.text).not.toContain('Did you mean')
  })

  it('answers for the types and UI SDK parts a page mentions', async () => {
    const strings = await call('ui_get_component', { name: 'UiStrings' })
    expect(strings.text).toContain("from '@bonyad/ui/lib/ui-strings'")
    expect(strings.text).toContain("'Go to next page': string")
    const inner = await call('ui_get_component', {
      name: 'SheetPrimitive.Popup.Props',
    })
    expect(inner.isError).toBe(false)
    expect(inner.text).toContain('ui_get_component({ name: "sheet" })')
  })

  it('shows a controlled month with marked days for jalali-calendar', async () => {
    const { text } = await call('ui_get_component', { name: 'jalali-calendar' })
    for (const part of [
      'month={month}',
      'onMonthChange={setMonth}',
      'modifiers={',
      'modifiersClassNames={',
      'components={',
      "from '@bonyad/ui/jalali-calendar'",
    ])
      expect(text).toContain(part)
  })

  it('answers the first ten items of a longer batch and lists the rest', async () => {
    const names = [
      ...'button card dialog input select tabs table badge field sheet'.split(
        ' ',
      ),
      'drawer',
      'popover',
    ]
    const got = await call('ui_get_component', { names })
    expect(got.isError).toBe(false)
    expect(got.text).toContain('# Select')
    expect(got.text).toContain('# Sheet')
    expect(got.text).not.toContain('# Drawer')
    expect(nextCall(got.text).names).toEqual(['drawer', 'popover'])

    const found = await call('ui_find_component', { needs: names, limit: 1 })
    expect(found.isError).toBe(false)
    expect(found.structuredContent?.results).toHaveLength(10)
    expect(found.structuredContent?.omitted).toEqual(['drawer', 'popover'])
    expect(found.text).toContain(
      'Next: ui_find_component({"needs":["drawer","popover"],"limit":1})',
    )
  })

  it('keeps every answer small, whole for the first names, with the call for the rest', async () => {
    const batches = [
      'button card badge dialog accordion tabs select checkbox textarea file-dropzone',
      'chart bottom-navigation navigation-menu field collapsible number-input date-range-picker persian button',
      'button date-picker number-input carousel dialog toggle-group sonner checkbox persian theme',
    ]
    for (const detail of ['compact', 'examples', 'full'])
      for (const batch of batches) {
        const wanted = batch.split(' ')
        const answered: string[] = []
        let args: Record<string, unknown> = { names: wanted, detail }
        for (let calls = 0; calls < 10; calls++) {
          const { text } = await call('ui_get_component', args)
          // One page is never cut, so an answer with only that may be longer.
          expect(Buffer.byteLength(text)).toBeLessThan(20_000)
          const asked = args.names as string[]
          const next = /Next: ui_get_component\(\{"names"/.test(text)
            ? nextCall(text)
            : undefined
          const left = (next?.names as string[] | undefined) ?? []
          expect(left.length).toBeLessThan(asked.length)
          answered.push(...asked.slice(0, asked.length - left.length))
          if (!next) break
          expect(next.detail ?? 'compact').toBe(detail)
          args = next
        }
        expect(answered).toEqual(wanted)
      }
  })

  it('has the parts, props and an example of each in a batch', async () => {
    const { text } = await call('ui_get_component', {
      names: ['button', 'dialog', 'tabs', 'file-dropzone'],
    })
    expect(Buffer.byteLength(text)).toBeLessThan(12_000)
    expect(text.match(/^## Example$/gm)).toHaveLength(4)
    for (const part of [
      'DialogFooter',
      '`dialog-footer`',
      '<TabsContent',
      'onValueChange?: (files: File[]) => void',
      '`destructive`',
    ])
      expect(text).toContain(part)
  })

  it('names the examples of one component that do not fit', async () => {
    const { text } = await call('ui_get_component', {
      name: 'item',
      detail: 'examples',
    })
    expect(Buffer.byteLength(text)).toBeLessThan(20_000)
    const next = await call('ui_get_component', nextCall(text))
    expect(next.isError).toBe(false)
    expect(next.text).toContain('Example:')
  })

  it('says which parameters a tool has when one is misnamed, and suggests closest Tabler icon', async () => {
    const doctor = await call('ui_doctor', { folder: '/app' })
    expect(doctor.isError).toBe(true)
    expect(doctor.text).toContain(
      'ui_doctor has no parameter "folder". Its parameters: appDir, dir, srcDir, files',
    )
    const get = await call('ui_get_component', { component: 'button' })
    expect(get.text).toContain('Its parameters: name, names, detail, example')

    const guessedIcon = await call('ui_get_component', {
      name: 'IconTriangleAlert',
    })
    expect(guessedIcon.isError).toBe(true)
    expect(guessedIcon.text).toContain('IconAlertTriangle')

    const realIcon = await call('ui_get_component', {
      name: 'IconAlertTriangle',
    })
    expect(realIcon.isError).toBe(false)
    expect(realIcon.text).toContain('@tabler/icons-react')
  })

  it('gives a page once in a batch, and the long version on request', async () => {
    const twice = await call('ui_get_component', {
      names: ['formatMoney', 'formatDate'],
    })
    expect(twice.text.match(/^# Persian helpers/gm)).toHaveLength(1)
    const full = await call('ui_get_component', {
      name: 'persian',
      detail: 'full',
    })
    expect(full.text).toContain('## formatRelative')

    const theme = await call('ui_get_component', { name: 'theme' })
    expect(theme.text).toContain("classList.toggle('dark'")
    expect(theme.text).not.toContain('`--duration-press`')
    const tokens = await call('ui_get_component', {
      name: 'theme',
      detail: 'full',
    })
    expect(tokens.text).toContain('`--duration-press`')

    const alone = await call('ui_get_component', { name: 'date-picker' })
    expect(alone.text).toContain('{ dayOfWeek: [5] }] }}')
    expect(alone.text).toContain("captionLayout: 'dropdown',\n")
    const batch = await call('ui_get_component', {
      names: ['date-picker', 'button'],
    })
    expect(batch.text).toContain('2 more: `ui_get_component(')
  })

  it('shows lines, stacked bars, the tooltip context and axis format for chart', async () => {
    const { text } = await call('ui_get_component', { name: 'chart' })
    for (const part of [
      "color: 'branch'",
      'ctx.primaryPoint?.datum',
      'format: (value: number) =>',
    ])
      expect(text).toContain(part)
    expect(text).toMatch(/import \{[^}]*\blineY\b[^}]*\} from '@/)
    expect(text).toMatch(
      /^- Import: `import \{[^`]*\bdefineChart\b[^`]*\bscaleBand\b[^`]*\btooltip\b[^`]*\} from '@bonyad\/ui\/chart'`$/m,
    )

    // Batched compact responses keep the @bonyad/ui/<name> import in examples so they run as-is.
    const batch = await call('ui_get_component', {
      names: ['chart', 'card'],
    })
    expect(batch.text).toMatch(
      /import \{[^}]*\bbarY\b[^}]*\bdefineChart\b[^}]*\bscaleBand\b[^}]*\btooltip\b[^}]*\} from '@bonyad\/ui\/chart'/,
    )
    expect(batch.text).toContain("from '@bonyad/ui/card'")
  })

  it('states the digits rule in the instructions and the persian page', async () => {
    expect(client.getInstructions()).toContain('${formatNumber(65)} متری')
    const { text } = await call('ui_get_component', { name: 'persian' })
    expect(text).toContain('no Latin digit belongs inside Persian text')
  })

  it('returns structuredContent from ui_doctor', async () => {
    const demo = resolve(
      dirname(fileURLToPath(import.meta.url)),
      '../../../apps/demo',
    )
    const res = await call('ui_doctor', { appDir: demo })
    expect(res.isError).toBe(false)
    expect(res.text).toContain('0 error(s)')
    expect(res.structuredContent).toMatchObject({
      errors: 0,
    })
    expect(Array.isArray(res.structuredContent?.findings)).toBe(true)
  })

  it('takes ui_doctor dir alias and srcDir as documented', async () => {
    const { tools } = await client.listTools()
    const schema = tools.find((t) => t.name === 'ui_doctor')!.inputSchema
    expect(Object.keys(schema.properties ?? {}).sort()).toEqual([
      'appDir',
      'dir',
      'files',
      'srcDir',
    ])
    const demo = resolve(
      dirname(fileURLToPath(import.meta.url)),
      '../../../apps/demo',
    )
    const byDir = await call('ui_doctor', { dir: demo })
    expect(byDir.isError).toBe(false)
    expect(byDir.structuredContent).toMatchObject({ errors: 0 })
    const res = await call('ui_doctor', { appDir: demo, srcDir: 'src' })
    expect(res.structuredContent).toMatchObject({ errors: 0 })
    const missing = await call('ui_doctor', { appDir: demo, srcDir: 'web' })
    expect(missing.structuredContent).toMatchObject({ errors: 1 })
    expect(missing.text).toContain('srcDir "web" is not a folder')
  })
})
