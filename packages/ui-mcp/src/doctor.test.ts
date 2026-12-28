import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { doctor, formatFindings } from './doctor.js'

const dirs: string[] = []
afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

function app(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'ui-doctor-'))
  dirs.push(dir)
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), code)
  }
  return dir
}

const errors = (dir: string) =>
  doctor(dir)
    .filter((f) => f.level === 'error')
    .map((f) => f.check)
const warnings = (dir: string) =>
  doctor(dir)
    .filter((f) => f.level === 'warn')
    .map((f) => f.check)

describe('ui_doctor', () => {
  it('names the imported icons that the installed package does not have', () => {
    const dir = app({
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
      }),
      'node_modules/@tabler/icons-react/package.json': '{}',
      'node_modules/@tabler/icons-react/dist/esm/tabler-icons-react.mjs':
        "export { default as IconCurrency } from './icons/IconCurrency.mjs';",
      'src/App.tsx':
        "import { IconCurrency, IconCurrencyToman } from '@tabler/icons-react'",
    })
    const icons = doctor(dir).filter((finding) => finding.check === 'icons')
    expect(icons).toHaveLength(1)
    expect(icons[0]).toMatchObject({
      level: 'error',
      file: 'src/App.tsx',
      line: 1,
      fix: 'Use one that exists, e.g. IconCurrency.',
    })
  })

  it('passes the demo panel', () => {
    const demo = resolve(
      dirname(fileURLToPath(import.meta.url)),
      '../../../apps/demo',
    )
    expect(errors(demo)).toEqual([])
    expect(warnings(demo)).toEqual([])
  })

  it('reports every setup mistake', () => {
    const dir = app({
      'package.json': JSON.stringify({
        dependencies: { react: '19', 'lucide-react': '1' },
      }),
      'index.html': '<html><body></body></html>',
      'src/index.css': `@import 'tailwindcss';\n`,
      'src/main.tsx': `import { Button } from '@bonyad/ui'\nimport { Plus } from 'lucide-react'\nexport const A = () => <div className="ml-2 text-left bg-[#fff]" />\n`,
    })
    expect(errors(dir)).toEqual([
      'package',
      'css',
      'css',
      'html',
      'providers',
      'imports',
      'icons',
    ])
    expect(warnings(dir)).toEqual(
      expect.arrayContaining(['rtl', 'theme', 'html']),
    )
  })

  it('says what to do when a script imports the stylesheet', () => {
    const files = {
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': '<html lang="en" dir="ltr"><body></body></html>',
      'src/app/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nimport '@bonyad/ui/styles.css'\nexport const A = () => <DirectionProvider direction="ltr"><div /></DirectionProvider>\n`,
    }
    const css = (dir: string) =>
      doctor(dir).filter((f) => f.level !== 'ok' && f.check === 'css')
    expect(css(app(files))).toEqual([
      {
        level: 'error',
        check: 'css',
        message:
          '@bonyad/ui/styles.css is imported in a script: import it in a .css file.',
        file: 'src/app/main.tsx',
        line: 2,
        fix: 'Create src/index.css with `@import "@bonyad/ui/styles.css";`, and replace this line with `import \'../index.css\'` (once).',
      },
    ])
    // With a stylesheet already there, the import belongs in it.
    const [finding] = css(app({ ...files, 'src/app/app.css': 'body {}\n' }))
    expect(finding!.fix).toContain('Start src/app/app.css with')
    expect(finding!.fix).toContain("import './app.css'")
    // No import anywhere, or only in a comment: the general message.
    const [none] = css(
      app({
        ...files,
        'src/app/main.tsx': files['src/app/main.tsx'].replace(
          "import '@bonyad/ui/styles.css'",
          "// import '@bonyad/ui/styles.css'",
        ),
      }),
    )
    expect(none!.message).toContain('in src/**/*.css')
    expect(none!.file).toBeUndefined()
  })

  it('accepts a correct RTL Persian app', () => {
    const dir = app({
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': '<html lang="fa" dir="rtl"><body></body></html>',
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nimport { LocaleProvider } from '@bonyad/ui/locale'\nexport const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR"><div className="ms-2 text-start" /></LocaleProvider></DirectionProvider>\n`,
    })
    expect(doctor(dir).filter((f) => f.level !== 'ok')).toEqual([])
  })

  it('asks for the library behind a component when the app imports it', () => {
    const files = (extra: object) =>
      app({
        'package.json': JSON.stringify({
          dependencies: {
            '@bonyad/ui': '^0.1.0',
            '@tabler/icons-react': '^3',
            ...extra,
          },
          devDependencies: { '@tailwindcss/vite': '^4' },
        }),
        'index.html': '<html lang="en" dir="ltr"><body></body></html>',
        'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
        'src/chart.ts': `import { scaleBand } from '@tanstack/charts/scales/band'\nimport { toast } from 'sonner'\nexport const s = [scaleBand, toast]\n`,
      })
    const found = (dir: string) =>
      doctor(dir)
        .filter((f) => f.message.includes('imported but'))
        .map((f) => [f.file, f.fix])
    expect(found(files({}))).toEqual([
      ['src/chart.ts', '`pnpm add @tanstack/charts`'],
      ['src/chart.ts', '`pnpm add sonner`'],
    ])
    expect(found(files({ '@tanstack/charts': '^1', sonner: '^2' }))).toEqual([])
  })

  it("requires Ravand's stylesheet when Ravand is installed", () => {
    const files = (css: string) => ({
      'package.json': JSON.stringify({
        dependencies: {
          '@bonyad/ui': '^0.1.0',
          '@bonyad/ravand': '^0.1.0',
          '@tabler/icons-react': '^3',
        },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': '<html lang="fa" dir="rtl"><body></body></html>',
      'src/index.css': css,
      'src/main.tsx': `import { RavandProvider } from '@bonyad/ravand/app'\nexport const A = () => <RavandProvider locale="fa-IR"><div /></RavandProvider>\n`,
    })
    const ui = `@import '@bonyad/ui/styles.css';\n`
    expect(errors(app(files(ui)))).toEqual(['css'])
    expect(
      errors(app(files(`${ui}@import '@bonyad/ravand/styles.css';\n`))),
    ).toEqual([])
  })

  it('accepts a correct LTR app', () => {
    const dir = app({
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': '<html lang="en" dir="ltr"><body></body></html>',
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nexport const A = () => <DirectionProvider direction="ltr"><div className="ms-2 text-start" /></DirectionProvider>\n`,
    })
    expect(doctor(dir).filter((f) => f.level !== 'ok')).toEqual([])
  })

  it('reports a mismatch between html dir and DirectionProvider direction', () => {
    const dir = app({
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': '<html lang="en" dir="ltr"><body></body></html>',
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nexport const A = () => <DirectionProvider direction="rtl"><div className="ms-2 text-start" /></DirectionProvider>\n`,
    })
    expect(errors(dir)).toEqual(['providers'])
  })
  const setup = (
    html: string,
    main: string,
    extra: Record<string, string> = {},
  ) =>
    app({
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': html,
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': main,
      ...extra,
    })

  it('derives RavandProvider direction from dir, else locale, else ltr (en-US)', () => {
    const bare = `import { RavandProvider } from '@bonyad/ravand/app'\nexport const A = () => <RavandProvider errors={{}}>x</RavandProvider>\n`
    // Default is en-US, ltr.
    expect(errors(setup('<html lang="en" dir="ltr">', bare))).toEqual([])
    const rtlFindings = doctor(setup('<html lang="fa" dir="rtl">', bare))
    expect(rtlFindings.filter((f) => f.level === 'error')).toEqual([
      expect.objectContaining({
        check: 'providers',
        file: 'src/main.tsx',
        line: 2,
        message: expect.stringContaining(
          'defaults to locale="en-US", dir="ltr"',
        ),
        fix: expect.stringContaining('<RavandProvider locale="fa-IR">'),
      }),
      expect.objectContaining({
        check: 'providers',
        file: 'src/main.tsx',
        line: 2,
        message: expect.stringContaining('locale defaults to "en-US"'),
        fix: expect.stringContaining('<RavandProvider locale="fa-IR">'),
      }),
    ])
    // locale="fa-IR" implies rtl; locale="ar-EG" implies rtl; locale="de-DE" implies ltr.
    const fa = bare.replace('errors={{}}', 'locale="fa-IR" errors={{}}')
    expect(errors(setup('<html lang="fa" dir="rtl">', fa))).toEqual([])
    expect(errors(setup('<html lang="fa" dir="ltr">', fa))).toEqual([
      'providers',
    ])
    const faLtr = bare.replace(
      'errors={{}}',
      'locale="fa-IR" dir="ltr" errors={{}}',
    )
    expect(errors(setup('<html lang="fa" dir="ltr">', faLtr))).toEqual([])
    const ar = bare.replace(
      'errors={{}}',
      'locale="ar-EG" strings={{}} errors={{}}',
    )
    expect(errors(setup('<html lang="ar" dir="rtl">', ar))).toEqual([])
    // Dynamic locale expression: direction and language are unknown, not flagged.
    const dynamicLocale = `export const A = ({ locale }) => <RavandProvider locale={locale}>x</RavandProvider>\n`
    expect(
      doctor(setup('<html lang="fa" dir="rtl">', dynamicLocale)).filter(
        (f) => f.level !== 'ok',
      ),
    ).toEqual([])
  })

  it('defaults DirectionProvider to ltr', () => {
    const main = `import { DirectionProvider } from '@bonyad/ui/direction'\nimport { LocaleProvider } from '@bonyad/ui/locale'\nexport const A = () => <DirectionProvider><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', main))).toEqual([
      'providers',
    ])
  })

  it('reports any disagreeing provider, and an implicit one as a warning beside one that agrees', () => {
    const two = `export const A = () => <RavandProvider locale="fa-IR" dir="ltr"><DirectionProvider direction={'ltr'}>x</DirectionProvider></RavandProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', two))).toEqual([
      'providers',
      'providers',
    ])
    // A DirectionProvider left at its "ltr" default beside one that agrees: likely an oversight.
    const implicit = `export const A = () => <RavandProvider locale="fa-IR"><DirectionProvider>chart</DirectionProvider></RavandProvider>\n`
    const dir = setup('<html lang="fa" dir="rtl">', implicit)
    expect(errors(dir)).toEqual([])
    expect(warnings(dir)).toEqual(['providers'])
    const dynamic = `export const A = ({ d }) => <RavandProvider dir={d}>x</RavandProvider>\n`
    expect(errors(setup('<html lang="en" dir="ltr">', dynamic))).toEqual([])
  })

  it('accepts explicit LTR regions inside an RTL app', () => {
    const issues = (dir: string) => doctor(dir).filter((f) => f.level !== 'ok')
    // Nested in the same file, under RavandProvider or DirectionProvider.
    for (const root of [
      '<RavandProvider locale="fa-IR">',
      '<RavandProvider locale="fa-IR" dir="rtl">',
      '<DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">',
    ]) {
      const close = root.startsWith('<Ravand')
        ? '</RavandProvider>'
        : '</LocaleProvider></DirectionProvider>'
      const main = `export const A = () => ${root}<DirectionProvider direction="ltr"><pre>{json}</pre></DirectionProvider>${close}\n`
      expect(issues(setup('<html lang="fa" dir="rtl">', main))).toEqual([])
    }
    // In its own component file, with direction={'ltr'} or a misnamed dir="ltr".
    const dir = setup(
      '<html lang="fa" dir="rtl">',
      `export const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`,
      {
        'src/components/CodeBlock/CodeBlock.tsx': `export const CodeBlock = ({ code }) => <DirectionProvider direction={'ltr'}><pre>{code}</pre></DirectionProvider>\n`,
        'src/components/Json/Json.tsx': `export const Json = ({ v }) => <DirectionProvider dir="ltr"><pre>{v}</pre></DirectionProvider>\n`,
      },
    )
    expect(issues(dir)).toEqual([])
    expect(doctor(dir)).toContainEqual(
      expect.objectContaining({
        level: 'ok',
        check: 'providers',
        file: 'src/components/CodeBlock/CodeBlock.tsx',
        message: expect.stringContaining('scopes a ltr region'),
      }),
    )
    // A root whose direction comes from an expression may follow <html dir>.
    const dynamic = `export const A = ({ d }) => <DirectionProvider direction={d}><LocaleProvider locale="fa-IR"><DirectionProvider direction="ltr">x</DirectionProvider></LocaleProvider></DirectionProvider>\n`
    expect(issues(setup('<html lang="fa" dir="rtl">', dynamic))).toEqual([])
  })

  it('still reports a wrong root and a misnamed dir', () => {
    // Every provider disagrees with <html dir>: the root is wrong, the region rule does not apply.
    const ltrOnly = `export const A = () => <LocaleProvider locale="fa-IR"><DirectionProvider direction="ltr"><DirectionProvider direction="ltr">x</DirectionProvider></DirectionProvider></LocaleProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', ltrOnly))).toEqual([
      'providers',
      'providers',
    ])
    // RavandProvider is always the app's root.
    const ravand = `export const A = () => <RavandProvider locale="fa-IR" dir="ltr"><DirectionProvider direction="rtl">x</DirectionProvider></RavandProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', ravand))).toEqual([
      'providers',
    ])
    // DirectionProvider has no dir prop: dir="rtl" still renders "ltr".
    const misnamed = `export const A = () => <RavandProvider locale="fa-IR"><DirectionProvider dir="rtl">x</DirectionProvider></RavandProvider>\n`
    expect(
      doctor(setup('<html lang="fa" dir="rtl">', misnamed)).filter(
        (f) => f.level !== 'ok',
      ),
    ).toEqual([
      expect.objectContaining({
        level: 'warn',
        check: 'providers',
        line: 1,
        fix: '<DirectionProvider direction="rtl">',
      }),
    ])
  })

  it('checks <html lang> against LocaleProvider / RavandProvider and warns when strings are missing for other languages', () => {
    const issues = (dir: string) => doctor(dir).filter((f) => f.level !== 'ok')

    // Missing LocaleProvider in a Persian app (the old assumption that direction="rtl" meant Persian).
    const noLocaleFa = setup(
      '<html lang="fa" dir="rtl">',
      `export const A = () => <DirectionProvider direction="rtl">x</DirectionProvider>\n`,
    )
    expect(issues(noLocaleFa)).toEqual([
      expect.objectContaining({
        level: 'error',
        check: 'providers',
        message: expect.stringContaining('has no LocaleProvider'),
        fix: expect.stringContaining('<LocaleProvider locale="fa-IR">'),
      }),
    ])

    // Missing LocaleProvider in an English app is fine (default is en-US).
    const noLocaleEn = setup(
      '<html lang="en" dir="ltr">',
      `export const A = () => <DirectionProvider direction="ltr">x</DirectionProvider>\n`,
    )
    expect(issues(noLocaleEn)).toEqual([])

    // Mismatched LocaleProvider or RavandProvider at the root.
    const wrongLocale = setup(
      '<html lang="fa" dir="rtl">',
      `export const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="en-US">x</LocaleProvider></DirectionProvider>\n`,
    )
    expect(errors(wrongLocale)).toEqual(['providers'])
    const wrongRavand = setup(
      '<html lang="en" dir="ltr">',
      `export const A = () => <RavandProvider locale="fa-IR" dir="ltr">x</RavandProvider>\n`,
    )
    expect(errors(wrongRavand)).toEqual(['providers'])

    // Nested LocaleProvider with another language is a deliberate region; omitted locale inherits.
    const nested = setup(
      '<html lang="fa" dir="rtl">',
      `export const A = () => <RavandProvider locale="fa-IR"><LocaleProvider locale="en-US">EN</LocaleProvider><LocaleProvider currency="USD">$</LocaleProvider></RavandProvider>\n`,
    )
    expect(issues(nested)).toEqual([])
    expect(doctor(nested)).toContainEqual(
      expect.objectContaining({
        level: 'ok',
        check: 'providers',
        message: expect.stringContaining('scopes a en-US region'),
      }),
    )

    // Non-fa/en locale without strings warns that component texts stay English.
    const deNoStrings = setup(
      '<html lang="de" dir="ltr">',
      `export const A = () => <DirectionProvider direction="ltr"><LocaleProvider locale="de-DE" currency="EUR">x</LocaleProvider></DirectionProvider>\n`,
    )
    expect(errors(deNoStrings)).toEqual([])
    expect(issues(deNoStrings)).toEqual([
      expect.objectContaining({
        level: 'warn',
        check: 'providers',
        message: expect.stringContaining('stay English'),
      }),
    ])
    const deWithStrings = setup(
      '<html lang="de" dir="ltr">',
      `export const A = () => <DirectionProvider direction="ltr"><LocaleProvider locale="de-DE" currency="EUR" strings={{ Close: 'Schließen' }}>x</LocaleProvider></DirectionProvider>\n`,
    )
    expect(issues(deWithStrings)).toEqual([])
    const arRavandNoStrings = setup(
      '<html lang="ar" dir="rtl">',
      `export const A = () => <RavandProvider locale="ar-EG">x</RavandProvider>\n`,
    )
    expect(errors(arRavandNoStrings)).toEqual([])
    expect(warnings(arRavandNoStrings)).toEqual(['providers'])

    // Dynamic expressions are never flagged.
    const dynamicBoth = setup(
      '<html lang="de" dir="ltr">',
      `export const A = ({ loc, dir }) => <DirectionProvider direction={dir}><LocaleProvider locale={loc}>x</LocaleProvider></DirectionProvider>\n`,
    )
    expect(issues(dynamicBoth)).toEqual([])
    const dynamicHtml = setup(
      '<html lang={lang} dir={dir}>',
      `export const A = () => <RavandProvider locale="fa-IR">x</RavandProvider>\n`,
    )
    expect(issues(dynamicHtml)).toEqual([])
  })

  it('reads the source from src/, else app/, else srcDir', () => {
    const pkg = JSON.stringify({
      dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
      devDependencies: { '@tailwindcss/postcss': '^4' },
    })
    const root = `import { DirectionProvider } from '@bonyad/ui/direction'\nimport { LocaleProvider } from '@bonyad/ui/locale'\nexport default function Root() {\n  return <html lang="fa" dir="rtl"><body><DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR"><div className="ms-2" /></LocaleProvider></DirectionProvider></body></html>\n}\n`
    const issues = (dir: string, srcDir?: string) =>
      doctor(dir, srcDir === undefined ? {} : { srcDir }).filter(
        (f) => f.level !== 'ok',
      )

    // React Router / Next.js: app/, with <html dir> in a root component instead of index.html.
    const routerApp = app({
      'package.json': pkg,
      'app/app.css': `@import '@bonyad/ui/styles.css';\n`,
      'app/root.tsx': root,
      'app/routes/home.tsx': `export default () => <p className="ml-2">x</p>\n`,
    })
    expect(issues(routerApp)).toEqual([
      expect.objectContaining({
        check: 'rtl',
        file: 'app/routes/home.tsx',
        line: 1,
      }),
    ])
    expect(doctor(routerApp)).toContainEqual(
      expect.objectContaining({
        check: 'html',
        message: '<html dir="rtl"> in app/root.tsx',
      }),
    )
    expect(issues(routerApp, 'app')).toEqual(issues(routerApp))
    // The same <html> without dir is an error at its line.
    const noDir = app({
      'package.json': pkg,
      'app/app.css': `@import '@bonyad/ui/styles.css';\n`,
      'app/root.tsx': root.replace(' dir="rtl"', ''),
    })
    expect(
      doctor(noDir).filter((f) => f.check === 'html' && f.level === 'error'),
    ).toEqual([expect.objectContaining({ file: 'app/root.tsx', line: 4 })])

    // src/ wins over app/ (e.g. src/app/ in Next.js lives inside src/).
    const both = app({
      'package.json': pkg,
      'index.html': '<html lang="fa" dir="rtl">',
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': `export const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`,
      'app/ignored.tsx': `export const B = () => <p className="pl-2" />\n`,
    })
    expect(issues(both)).toEqual([])
    expect(issues(both, 'app').map((f) => f.check)).toEqual(
      expect.arrayContaining(['css', 'providers', 'rtl']),
    )

    // An explicit folder, relative or absolute.
    const custom = app({
      'package.json': pkg,
      'index.html': '<html lang="fa" dir="rtl">',
      'client/src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'client/src/main.tsx': `export const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`,
    })
    expect(issues(custom, 'client/src')).toEqual([])
    expect(issues(custom, join(custom, 'client/src'))).toEqual([])
    expect(doctor(custom, { srcDir: 'client/src' })).toContainEqual(
      expect.objectContaining({
        check: 'source',
        message: 'checking client/src/',
      }),
    )

    // A missing folder is one clear error, not a cascade.
    expect(issues(custom)).toEqual([
      expect.objectContaining({
        level: 'error',
        check: 'source',
        message: expect.stringContaining('No src/ or app/ folder'),
        fix: expect.stringContaining('--src-dir'),
      }),
    ])
    expect(issues(custom, 'web')).toEqual([
      expect.objectContaining({
        level: 'error',
        check: 'source',
        message: expect.stringContaining('srcDir "web" is not a folder'),
      }),
    ])
  })

  it('skips tests, stories, mocks and generated files, and ignores comments', () => {
    const bad = `import { Button } from '@bonyad/ui'\n`
    const dir = setup(
      '<html lang="fa" dir="rtl">',
      `import { DirectionProvider } from '@bonyad/ui/direction'\nimport { LocaleProvider } from '@bonyad/ui/locale'\n// import { X } from '@bonyad/ui'\nexport const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`,
      {
        'src/index.css': `/* @import 'tailwindcss'; */\n@import '@bonyad/ui/styles.css';\n`,
        'src/a.test.tsx': bad,
        'src/a.stories.tsx': bad,
        'src/routeTree.gen.ts': bad,
        'src/mocks/handlers.ts': bad,
        'src/__tests__/a.tsx': bad,
      },
    )
    expect(doctor(dir).filter((f) => f.level !== 'ok')).toEqual([])
  })

  it('gives source findings a file, a line and a fix, and lints only the files asked for', () => {
    const dir = setup(
      '<html lang="fa" dir="rtl">',
      `import { DirectionProvider } from '@bonyad/ui/direction'\nimport { LocaleProvider } from '@bonyad/ui/locale'\nexport const A = () => <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">x</LocaleProvider></DirectionProvider>\n`,
      {
        'src/Page.tsx': `import { Button } from '@bonyad/ui/buton'\nexport const P = () => <Button asChild><a /></Button>\n`,
      },
    )
    const findings = doctor(dir).filter((f) => f.level === 'error')
    expect(findings).toEqual([
      expect.objectContaining({
        check: 'imports',
        file: 'src/Page.tsx',
        line: 1,
        fix: 'Did you mean @bonyad/ui/button?',
      }),
      expect.objectContaining({
        check: 'as-child',
        file: 'src/Page.tsx',
        line: 2,
      }),
    ])
    expect(formatFindings(findings)).toContain(
      "✗ [imports] src/Page.tsx:1: '@bonyad/ui/buton' is not an @bonyad/ui export.\n    fix: Did you mean @bonyad/ui/button?",
    )
    expect(
      doctor(dir, { files: ['src/main.tsx'] }).filter(
        (f) => f.level === 'error',
      ),
    ).toEqual([])
  })
})

describe('ui_doctor: names, digits, charts and commands', () => {
  const found = (files: Record<string, string>, check: string) =>
    doctor(
      app({
        'package.json': '{ "dependencies": { "@bonyad/ui": "1" } }',
        'index.html': '<html lang="fa" dir="rtl">',
        ...files,
      }),
    ).filter((f) => f.check === check)

  it('gives the real exports for a guessed name', () => {
    const exports = found(
      {
        'src/App.tsx':
          "import {\n  Timeline,\n  TimelineContent,\n  Button as B,\n} from '@bonyad/ui/timeline'\n",
      },
      'exports',
    )
    expect(exports.map(({ line }) => line)).toEqual([3, 4])
    expect(exports[0]).toMatchObject({
      level: 'error',
      fix: expect.stringContaining('TimelineDescription'),
    })
    expect(exports[1]!.fix).toBe("Import Button from '@bonyad/ui/button'.")
  })

  it('knows a name only the installed version has', () => {
    const files = {
      'node_modules/@bonyad/ui/package.json': JSON.stringify({
        exports: { './timeline': { types: './timeline.d.ts' } },
      }),
      'node_modules/@bonyad/ui/timeline.d.ts': 'export { TimelineContent };\n',
      'src/App.tsx': "import { TimelineContent } from '@bonyad/ui/timeline'",
    }
    expect(found(files, 'exports')).toEqual([])
  })

  it.each([
    '${12}',
    '${100 + i}',
    '${i}',
    '${String(random.int(1, 40))}',
    '${Math.round(price / 1000)}',
    '${(i * 3) % 7}',
    '${rows.length}',
  ])('reports the plain number in پلاک %s, also in mock data', (part) => {
    const code = `export const rows = names.map((name, i) => ({ address: \`\${name}، پلاک ${part}\` }))`
    expect(found({ 'src/mocks/db.ts': code }, 'digits')).toHaveLength(1)
    expect(found({ 'src/data.ts': code }, 'digits')).toHaveLength(1)
  })

  it.each([
    '${n}',
    '${row.number}',
    '${formatNumber(100 + i)}',
    '${toPersianDigits(i)}',
    '${NAMES[i % 3]}',
    "${i % 2 ? 'الف' : 'ب'}",
    '${code + suffix}',
    '${count(1, 2)}',
  ])('leaves پلاک %s alone: it may be formatted already', (part) => {
    const code = `export const rows = names.map((name, i) => ({ address: \`پلاک ${part}\` }))`
    expect(found({ 'src/mocks/db.ts': code }, 'digits')).toEqual([])
  })

  it('leaves converted texts, ids and Arabic panels alone', () => {
    const src = {
      'src/data.ts':
        'export const a = rows.map((r, i) => [toPersianDigits(`پلاک ${i + 1}`), `id-${i + 1}`])',
    }
    expect(found(src, 'digits')).toEqual([])
    expect(
      found(
        {
          'index.html': '<html lang="ar-SA" dir="rtl">',
          'src/data.ts': 'export const a = rows.map((r, i) => `غرفة ${i + 1}`)',
        },
        'digits',
      ),
    ).toEqual([])
  })

  it.each([
    '<div style={{ height: `${(d.total / max) * 100}%` }} />',
    "<div style={{ height: 100 * d.total / max + '%' }} />",
    '<i><b className="bar" style={{ minHeight: 4, height: (d.total / maxTotal) * 120 }} /></i>',
  ])('reports a hand-made chart: %s', (bar) => {
    const code = `export const C = () => <div>{days.map((d) => (${bar}))}</div>`
    const [chart, ...rest] = found({ 'src/C.tsx': code }, 'chart')
    expect(chart!.fix).toContain('@bonyad/ui/chart')
    expect(rest).toEqual([])
  })

  it.each([
    // A progress bar, a meter, a skeleton, a calendar event, a virtual row.
    '<div style={{ width: `${d.done}%` }} />',
    '<Skeleton style={{ height: `${d.h}%` }} />',
    '<div style={{ top: `${d.start}%`, height: `${d.length}%` }} />',
    '<div style={{ height: d.size }} />',
    "<div style={{ height: '100%' }} />",
  ])('is quiet about %s', (element) => {
    const code = `export const C = () => <div>{days.map((d) => (${element}))}</div>`
    expect(found({ 'src/C.tsx': code }, 'chart')).toEqual([])
  })

  it('writes its commands for the package manager of the app', () => {
    const fix = (files: Record<string, string>) =>
      found({ 'src/a.ts': '', ...files }, 'package')
        .map((f) => f.fix)
        .join(' ')
    expect(fix({ 'package-lock.json': '' })).toContain(
      'npm install @tabler/icons-react',
    )
    expect(fix({ 'bun.lock': '' })).toContain('bun add -d @tailwindcss/vite')
    expect(fix({})).toContain('pnpm add @tabler/icons-react')
  })
})
