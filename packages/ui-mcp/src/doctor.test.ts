import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { doctor } from './doctor.js'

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
})
