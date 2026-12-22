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

  it('accepts a correct RTL app', () => {
    const dir = app({
      'package.json': JSON.stringify({
        dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
        devDependencies: { '@tailwindcss/vite': '^4' },
      }),
      'index.html': '<html lang="fa" dir="rtl"><body></body></html>',
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nexport const A = () => <DirectionProvider direction="rtl"><div className="ms-2 text-start" /></DirectionProvider>\n`,
    })
    expect(doctor(dir).filter((f) => f.level !== 'ok')).toEqual([])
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
      'src/main.tsx': `import { DirectionProvider } from '@bonyad/ui/direction'\nexport const A = () => <DirectionProvider direction="rtl"><div /></DirectionProvider>\n`,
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

  it('defaults RavandProvider to rtl', () => {
    const main = `import { RavandProvider } from '@bonyad/ravand/app'\nexport const A = () => <RavandProvider errors={{}}>x</RavandProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', main))).toEqual([])
    const findings = doctor(setup('<html lang="en" dir="ltr">', main))
    expect(findings.filter((f) => f.level === 'error')).toEqual([
      expect.objectContaining({
        check: 'providers',
        file: 'src/main.tsx',
        line: 2,
        message: expect.stringContaining('dir defaults to "rtl"'),
        fix: expect.stringContaining('<RavandProvider dir="ltr">'),
      }),
    ])
    const ltr = main.replace('errors={{}}', 'dir="ltr" errors={{}}')
    expect(errors(setup('<html lang="en" dir="ltr">', ltr))).toEqual([])
  })

  it('defaults DirectionProvider to ltr', () => {
    const main = `import { DirectionProvider } from '@bonyad/ui/direction'\nexport const A = () => <DirectionProvider>x</DirectionProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', main))).toEqual([
      'providers',
    ])
  })

  it('reports any disagreeing provider, and an implicit one as a warning beside one that agrees', () => {
    const two = `export const A = () => <RavandProvider dir="ltr"><DirectionProvider direction={'ltr'}>x</DirectionProvider></RavandProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', two))).toEqual([
      'providers',
      'providers',
    ])
    // A DirectionProvider left at its "ltr" default beside one that agrees: likely an oversight.
    const implicit = `export const A = () => <RavandProvider><DirectionProvider>chart</DirectionProvider></RavandProvider>\n`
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
      '<RavandProvider>',
      '<RavandProvider dir="rtl">',
      '<DirectionProvider direction="rtl">',
    ]) {
      const close = root.startsWith('<Ravand')
        ? '</RavandProvider>'
        : '</DirectionProvider>'
      const main = `export const A = () => ${root}<DirectionProvider direction="ltr"><pre>{json}</pre></DirectionProvider>${close}\n`
      expect(issues(setup('<html lang="fa" dir="rtl">', main))).toEqual([])
    }
    // In its own component file, with direction={'ltr'} or a misnamed dir="ltr".
    const dir = setup(
      '<html lang="fa" dir="rtl">',
      `export const A = () => <DirectionProvider direction="rtl">x</DirectionProvider>\n`,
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
    const dynamic = `export const A = ({ d }) => <DirectionProvider direction={d}><DirectionProvider direction="ltr">x</DirectionProvider></DirectionProvider>\n`
    expect(issues(setup('<html lang="fa" dir="rtl">', dynamic))).toEqual([])
  })

  it('still reports a wrong root and a misnamed dir', () => {
    // Every provider disagrees with <html dir>: the root is wrong, the region rule does not apply.
    const ltrOnly = `export const A = () => <DirectionProvider direction="ltr"><DirectionProvider direction="ltr">x</DirectionProvider></DirectionProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', ltrOnly))).toEqual([
      'providers',
      'providers',
    ])
    // RavandProvider is always the app's root.
    const ravand = `export const A = () => <RavandProvider dir="ltr"><DirectionProvider direction="rtl">x</DirectionProvider></RavandProvider>\n`
    expect(errors(setup('<html lang="fa" dir="rtl">', ravand))).toEqual([
      'providers',
    ])
    // DirectionProvider has no dir prop: dir="rtl" still renders "ltr".
    const misnamed = `export const A = () => <RavandProvider><DirectionProvider dir="rtl">x</DirectionProvider></RavandProvider>\n`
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

  it('reads the source from src/, else app/, else srcDir', () => {
    const pkg = JSON.stringify({
      dependencies: { '@bonyad/ui': '^0.1.0', '@tabler/icons-react': '^3' },
      devDependencies: { '@tailwindcss/postcss': '^4' },
    })
    const root = `import { DirectionProvider } from '@bonyad/ui/direction'\nexport default function Root() {\n  return <html lang="fa" dir="rtl"><body><DirectionProvider direction="rtl"><div className="ms-2" /></DirectionProvider></body></html>\n}\n`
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
    ).toEqual([expect.objectContaining({ file: 'app/root.tsx', line: 3 })])

    // src/ wins over app/ (e.g. src/app/ in Next.js lives inside src/).
    const both = app({
      'package.json': pkg,
      'index.html': '<html lang="fa" dir="rtl">',
      'src/index.css': `@import '@bonyad/ui/styles.css';\n`,
      'src/main.tsx': `export const A = () => <DirectionProvider direction="rtl">x</DirectionProvider>\n`,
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
      'client/src/main.tsx': `export const A = () => <DirectionProvider direction="rtl">x</DirectionProvider>\n`,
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
      `import { DirectionProvider } from '@bonyad/ui/direction'\n// import { X } from '@bonyad/ui'\nexport const A = () => <DirectionProvider direction="rtl">x</DirectionProvider>\n`,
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
      `import { DirectionProvider } from '@bonyad/ui/direction'\nexport const A = () => <DirectionProvider direction="rtl">x</DirectionProvider>\n`,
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
        check: 'base-ui',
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
