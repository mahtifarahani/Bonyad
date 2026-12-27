#!/usr/bin/env node
// Regenerates every raw shadcn file with the shadcn CLI, in a temporary project
// that copies this package's setup, then copies the result back.
//
//   node scripts/sync-shadcn.mjs           write the generated files into the repo
//   node scripts/sync-shadcn.mjs --check   fail if the repo differs from what the CLI writes
//   … --from <dir>                         reuse the CLI output kept in <dir> (made there when it
//                                          is missing), to try a patch in seconds
//
// Generated, never hand-edited:
//   packages/ui/src/components/ui/*  src/hooks/*  src/styles/globals.css  src/styles/shadcn.css
//   apps/storybook/src/examples/*    (shadcn's official <name>-example files)
//   apps/storybook/src/stories/ui/*  (one AllStates story per example)
//   apps/landing/src/docs/examples/* (the same examples in English, for the docs)
// On top of the CLI output, one codemod swaps cva and the `cn` package for
// tailwind-variants (`tv`, `cn`). The components' English text then reads
// the strings of the app's language (src/lib/ui-strings.tsx, keys from
// i18n/components.fa.json); the Storybook examples become Persian
// (i18n/components.fa.json + i18n/examples.fa.json) and their arrows mirror in
// RTL. Patches in packages/ui/patches/examples/*.patch are applied to the English examples before
// that, and the ones in packages/ui/patches/*.patch to everything, last.
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadMap, translate } from './i18n.mjs'

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const repoDir = join(pkgDir, '..', '..')
const examplesDir = join(repoDir, 'apps', 'storybook', 'src', 'examples')
const storiesDir = join(repoDir, 'apps', 'storybook', 'src', 'stories', 'ui')
const docsExamplesDir = join(
  repoDir,
  'apps',
  'landing',
  'src',
  'docs',
  'examples',
)
const check = process.argv.includes('--check')

const lock = JSON.parse(readFileSync(join(pkgDir, 'shadcn.lock.json'), 'utf8'))
const config = JSON.parse(readFileSync(join(pkgDir, 'components.json'), 'utf8'))

// Run pnpm the same way this script was started (works under any pnpm install).
const execPath = process.env.npm_execpath
const pnpm = (args, cwd) =>
  execPath && /\.(c|m)?js$/.test(execPath)
    ? execFileSync(process.execPath, [execPath, ...args], {
        cwd,
        stdio: 'inherit',
      })
    : execFileSync('pnpm', args, { cwd, stdio: 'inherit' })
const shadcn = (args, cwd) =>
  pnpm(['dlx', `shadcn@${lock.shadcn}`, ...args], cwd)

// 1. A throwaway Vite project with this package's tsconfig and Vite config.
const fromAt = process.argv.indexOf('--from')
const kept = fromAt === -1 ? undefined : resolve(process.argv[fromAt + 1])
const reuse = kept !== undefined && existsSync(join(kept, 'done'))
const tmp = kept ?? mkdtempSync(join(tmpdir(), 'bonyad-shadcn-'))
const [base, preset] = config.style.match(/^(.+)-([^-]+)$/).slice(1)
if (!reuse) {
  mkdirSync(tmp, { recursive: true })
  for (const file of ['tsconfig.json', 'vite.config.ts']) {
    cpSync(join(pkgDir, file), join(tmp, file))
  }
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  writeFileSync(
    join(tmp, 'package.json'),
    JSON.stringify(
      {
        name: 'bonyad-shadcn-sync',
        private: true,
        type: 'module',
        devDependencies: {
          '@tailwindcss/vite': pkg.devDependencies['@tailwindcss/vite'],
          tailwindcss: pkg.devDependencies.tailwindcss,
          vite: pkg.devDependencies.vite,
        },
      },
      null,
      2,
    ),
  )
  execFileSync('mkdir', ['-p', join(tmp, 'src', 'styles')])
  writeFileSync(
    join(tmp, 'src', 'styles', 'globals.css'),
    '@import "tailwindcss";\n',
  )

  // 2. init with the same style, then set the icon library, then add everything.
  shadcn(
    [
      'init',
      '-t',
      'vite',
      '-b',
      base,
      '-p',
      preset,
      '--rtl',
      '--no-monorepo',
      '-y',
    ],
    tmp,
  )
  // `rsc: true` keeps the registry's own "use client" lines. With `false` the CLI drops them from
  // some files and not from others, a different set in every run.
  const generatedConfig = JSON.parse(
    readFileSync(join(tmp, 'components.json'), 'utf8'),
  )
  writeFileSync(
    join(tmp, 'components.json'),
    `${JSON.stringify({ ...generatedConfig, iconLibrary: config.iconLibrary, rsc: config.rsc }, null, 2)}\n`,
  )
  // shadcn's UI SDK base has no `sonner` (it has its own toast) and examples for only a few
  // components (its dialog one has no form), and its calendar draws Persian dates in the Gregorian
  // calendar. Those come from the Base UI registry of the same preset, which for them imports
  // nothing from Base UI: only `@/components/ui/*`, which the CLI resolves to the files added first.
  const examples = lock.components
    .filter((name) => !lock.noExample?.includes(name))
    .map((name) => `${name}-example`)
  const borrowed = new Set(lock.fromBaseUi)
  const items = [...lock.components, ...examples]
  shadcn(
    [
      'add',
      ...items.filter((name) => !borrowed.has(name)),
      '--overwrite',
      '-y',
    ],
    tmp,
  )
  // An item names the others it needs, which the CLI looks up in the UI SDK registry: the
  // borrowed ones aren't there, and they are all in this list anyway.
  mkdirSync(join(tmp, 'borrowed'), { recursive: true })
  const files = await Promise.all(
    items
      .filter((name) => borrowed.has(name))
      .map(async (name) => {
        const url = `https://ui.shadcn.com/r/styles/base-${preset}/${name}.json`
        const response = await fetch(url)
        if (!response.ok) throw new Error(`${url}: ${response.status}`)
        const item = await response.json()
        item.registryDependencies = item.registryDependencies?.filter(
          (dependency) => !borrowed.has(dependency),
        )
        const file = join(tmp, 'borrowed', `${name}.json`)
        writeFileSync(file, JSON.stringify(item))
        return file
      }),
  )
  shadcn(['add', ...files, '--overwrite', '-y'], tmp)
  writeFileSync(join(tmp, 'done'), '')
}

// 3. The one codemod on top of the CLI output: tailwind-variants in place of
//    cva (class-variance-authority) and the `cn` package.
//      cva("base", { variants, … })  ->  tv({ base: "base", variants, … })
//      cn(...)                         ->  cn(...) from tailwind-variants
//    lib/utils.ts (which only re-exports `cn`) is not kept, and globals.css
//    loses the preset's Inter import (Bonyad ships YekanBakh).
const readStringLiteral = (source, start) => {
  const quote = source[start]
  if (!['"', "'", '`'].includes(quote)) return -1
  for (let i = start + 1; i < source.length; i++) {
    if (source[i] === '\\') i++
    else if (source[i] === quote) return i + 1
  }
  return -1
}
const cvaToTv = (source, file) => {
  let out = ''
  let rest = source
  for (let at = rest.indexOf('cva('); at !== -1; at = rest.indexOf('cva(')) {
    out += rest.slice(0, at)
    let i = at + 'cva('.length
    while (/\s/.test(rest[i])) i++
    const end = readStringLiteral(rest, i)
    if (end === -1)
      throw new Error(
        `${file}: cva() without a string base; extend the codemod`,
      )
    const baseClasses = rest.slice(i, end)
    let j = end
    while (/\s/.test(rest[j])) j++
    if (rest[j] === ',') {
      j++
      while (/\s/.test(rest[j])) j++
    }
    if (rest[j] === '{') {
      out += `tv({\n  base: ${baseClasses},`
      rest = rest.slice(j + 1)
    } else if (rest[j] === ')') {
      out += `tv({ base: ${baseClasses} })`
      rest = rest.slice(j + 1)
    } else {
      throw new Error(`${file}: unexpected cva() arguments; extend the codemod`)
    }
  }
  return out + rest
}
const toTailwindVariants = (source, file) => {
  const names = new Set()
  const withoutImports = source.replace(
    /^import \{([^}]*)\} from "(cn|class-variance-authority|@\/lib\/utils)"\n/gm,
    (_, specifiers) => {
      for (const name of specifiers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)) {
        names.add(name.replace(/^type cva$/, 'type tv').replace(/^cva$/, 'tv'))
      }
      return '\0tv-import\0'
    },
  )
  if (!names.size) return source
  const order = (name) => name.replace(/^type /, '')
  const line = `import { ${[...names].sort((a, b) => order(a).localeCompare(order(b))).join(', ')} } from "tailwind-variants"\n`
  const once = withoutImports
    .replace('\0tv-import\0', line)
    .replaceAll('\0tv-import\0', '')
  const result = cvaToTv(once, file)
  if (/\bcva\b|from "cn"|class-variance-authority/.test(result)) {
    throw new Error(`${file}: cva/cn left after the codemod; extend it`)
  }
  return result
}

// 3b. Workaround for a shadcn@4.24.1 `--rtl` bug: its `mergeProps` visitor only inspects the
//     first argument, whereas UI SDK templates pass `{ "data-slot": ... }` first and
//     `{ className: cn(...) }` second. Apply the same RTL class mapping to later `mergeProps`
//     arguments so classes like `right-3`, `right-1` and `-translate-x-px` aren't left physical.
//     Idempotent, so it stays harmless once upstream shadcn inspects every `mergeProps` argument.
const RTL_PHYSICAL_PREFIXES = [
  ['-ml-', '-ms-'],
  ['-mr-', '-me-'],
  ['ml-', 'ms-'],
  ['mr-', 'me-'],
  ['pl-', 'ps-'],
  ['pr-', 'pe-'],
  ['-left-', '-start-'],
  ['-right-', '-end-'],
  ['left-', 'start-'],
  ['right-', 'end-'],
  ['inset-l-', 'inset-inline-start-'],
  ['inset-r-', 'inset-inline-end-'],
  ['rounded-tl-', 'rounded-ss-'],
  ['rounded-tr-', 'rounded-se-'],
  ['rounded-bl-', 'rounded-es-'],
  ['rounded-br-', 'rounded-ee-'],
  ['rounded-l-', 'rounded-s-'],
  ['rounded-r-', 'rounded-e-'],
  ['rounded-tl', 'rounded-ss'],
  ['rounded-tr', 'rounded-se'],
  ['rounded-bl', 'rounded-es'],
  ['rounded-br', 'rounded-ee'],
  ['rounded-l', 'rounded-s'],
  ['rounded-r', 'rounded-e'],
  ['border-l-', 'border-s-'],
  ['border-r-', 'border-e-'],
  ['border-l', 'border-s'],
  ['border-r', 'border-e'],
  ['text-left', 'text-start'],
  ['text-right', 'text-end'],
  ['scroll-ml-', 'scroll-ms-'],
  ['scroll-mr-', 'scroll-me-'],
  ['scroll-pl-', 'scroll-ps-'],
  ['scroll-pr-', 'scroll-pe-'],
  ['float-left', 'float-start'],
  ['float-right', 'float-end'],
  ['clear-left', 'clear-start'],
  ['clear-right', 'clear-end'],
  ['origin-top-left', 'origin-top-start'],
  ['origin-top-right', 'origin-top-end'],
  ['origin-bottom-left', 'origin-bottom-start'],
  ['origin-bottom-right', 'origin-bottom-end'],
  ['origin-left', 'origin-start'],
  ['origin-right', 'origin-end'],
]
const RTL_SIDE_SKIP = ['-left-', '-right-', 'left-', 'right-']
const RTL_TRANSLATE_X = [
  ['-translate-x-', 'translate-x-'],
  ['translate-x-', '-translate-x-'],
]
const RTL_RESIZE_CURSORS = [
  ['cursor-w-resize', 'cursor-e-resize'],
  ['cursor-e-resize', 'cursor-w-resize'],
]
const splitTailwindToken = (token) => {
  let depth = 0
  let lastColon = -1
  for (let i = 0; i < token.length; i++) {
    const ch = token[i]
    if (ch === '[' || ch === '(') depth++
    else if (ch === ']' || ch === ')') depth--
    else if (ch === ':' && depth === 0) lastColon = i
  }
  const variant = lastColon === -1 ? '' : token.slice(0, lastColon)
  const rest = lastColon === -1 ? token : token.slice(lastColon + 1)
  const slash = rest.lastIndexOf('/')
  const inBracket =
    slash !== -1 && rest.indexOf('[') !== -1 && slash > rest.indexOf('[')
  if (slash !== -1 && !inBracket && !/^\[/.test(rest)) {
    return [variant, rest.slice(0, slash), rest.slice(slash + 1)]
  }
  return [variant, rest, '']
}
const applyRtlClasses = (classes) => {
  const tokens = classes.split(' ')
  const tokenSet = new Set(tokens)
  return tokens
    .flatMap((token) => {
      if (!token || token.startsWith('rtl:') || token.startsWith('ltr:'))
        return [token]
      if (token === 'cn-rtl-flip') return ['rtl:rotate-180']
      const [variant, util, opacity] = splitTailwindToken(token)
      if (!util) return [token]
      const join = (v, u) =>
        `${v ? `${v}:` : ''}${u}${opacity ? `/${opacity}` : ''}`
      for (const [from, to] of RTL_TRANSLATE_X) {
        if (util.startsWith(from)) {
          const mirrored = join(
            variant ? `rtl:${variant}` : 'rtl',
            util.replace(from, to),
          )
          return tokenSet.has(mirrored) ? [token] : [token, mirrored]
        }
      }
      for (const [from, to] of RTL_RESIZE_CURSORS) {
        if (util === from) {
          const mirrored = join(variant ? `rtl:${variant}` : 'rtl', to)
          return tokenSet.has(mirrored) ? [token] : [token, mirrored]
        }
      }
      const physicalSide =
        variant.includes('data-[side=left]') ||
        variant.includes('data-[side=right]') ||
        variant.includes('[data-side=left]') ||
        variant.includes('[data-side=right]')
      for (const [from, to] of RTL_PHYSICAL_PREFIXES) {
        if (physicalSide && RTL_SIDE_SKIP.some((p) => from.startsWith(p)))
          continue
        if (from.endsWith('-') ? util.startsWith(from) : util === from) {
          return [join(variant, util.replace(from, to))]
        }
      }
      return [token]
    })
    .join(' ')
}
const findMatching = (source, openIndex, openChar, closeChar) => {
  let depth = 0
  for (let i = openIndex; i < source.length; i++) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = readStringLiteral(source, i)
      if (end === -1) return -1
      i = end - 1
      continue
    }
    if (ch === openChar) depth++
    else if (ch === closeChar && --depth === 0) return i
  }
  return -1
}
const fixMergePropsRtl = (source) => {
  let out = ''
  let pos = 0
  for (
    let at = source.indexOf('mergeProps(', pos);
    at !== -1;
    at = source.indexOf('mergeProps(', pos)
  ) {
    const open = at + 'mergeProps'.length
    const close = findMatching(source, open, '(', ')')
    if (close === -1) break
    out += source.slice(pos, open)
    const call = source.slice(open, close + 1)
    // Rewrite string literals inside any `className: ...` property of `mergeProps(...)`.
    let fixed = ''
    let cPos = 0
    for (const match of call.matchAll(/\bclassName\s*:\s*/g)) {
      const valStart = match.index + match[0].length
      fixed += call.slice(cPos, valStart)
      if (call[valStart] === '"' || call[valStart] === "'") {
        const end = readStringLiteral(call, valStart)
        const quote = call[valStart]
        const inner = call.slice(valStart + 1, end - 1)
        fixed += `${quote}${applyRtlClasses(inner)}${quote}`
        cPos = end
      } else if (call.startsWith('cn(', valStart)) {
        const cnClose = findMatching(call, valStart + 2, '(', ')')
        if (cnClose === -1) {
          cPos = valStart
          continue
        }
        const cnCall = call.slice(valStart, cnClose + 1)
        let cnFixed = ''
        let i = 0
        while (i < cnCall.length) {
          const ch = cnCall[i]
          if (ch === '"' || ch === "'") {
            const end = readStringLiteral(cnCall, i)
            if (end === -1) break
            const inner = cnCall.slice(i + 1, end - 1)
            cnFixed += `${ch}${applyRtlClasses(inner)}${ch}`
            i = end
          } else {
            cnFixed += ch
            i++
          }
        }
        fixed += cnFixed
        cPos = cnClose + 1
      } else {
        cPos = valStart
      }
    }
    out += fixed + call.slice(cPos)
    pos = close + 1
  }
  return out + source.slice(pos)
}

/** Applies a folder's patches, in the order of their names, to `files` (repo path -> content). */
function applyPatches(files, dir) {
  const patches = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith('.patch'))
    : []
  if (!patches.length) return
  const scratch = mkdtempSync(join(tmpdir(), 'bonyad-patched-'))
  for (const [path, content] of files) {
    const target = join(scratch, relative(repoDir, path))
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  for (const patch of patches)
    execFileSync('git', ['apply', join(dir, patch)], {
      cwd: scratch,
      stdio: 'inherit',
    })
  for (const path of files.keys())
    files.set(
      path,
      readFileSync(join(scratch, relative(repoDir, path)), 'utf8'),
    )
  rmSync(scratch, { recursive: true, force: true })
}

// 4. Map generated files to their place in the repo.
const toUiImports = (source) =>
  source
    .replaceAll('"@/components/ui/', '"@bonyad/ui/')
    .replaceAll('"@/hooks/', '"@bonyad/ui/hooks/')
    .replaceAll('"@/components/', '"./')
    .replaceAll('from "input-otp"', 'from "@bonyad/ui/input-otp"')

const outputs = new Map() // repo path -> content
const addDir = (from, to, transform = (s) => s) => {
  if (!existsSync(from)) return
  for (const name of readdirSync(from, { withFileTypes: true })) {
    if (!name.isFile()) continue
    outputs.set(
      join(to, name.name),
      transform(readFileSync(join(from, name.name), 'utf8'), name.name),
    )
  }
}
const componentStrings = loadMap(join(pkgDir, 'i18n', 'components.fa.json'))
const exampleStrings = loadMap(join(pkgDir, 'i18n', 'examples.fa.json'))
const usedKeys = new Set()
const toPersian = (source, map) => {
  const result = translate(source, map)
  for (const key of result.used) usedKeys.add(key)
  return result.source
}
// In the components, each text with a key reads the strings of the nearest
// LocaleProvider instead (src/lib/ui-strings.tsx), English without one. React.use() reads a context anywhere in a component,
// so it works in JSX text, attributes and default parameters alike.
//   <span>Close</span>          ->  <span>{React.use(UiStringsContext)["Close"]}</span>
//   aria-label="Loading"         ->  aria-label={React.use(UiStringsContext)["Loading"]}
//   title = "Command Palette"    ->  title = React.use(UiStringsContext)["Command Palette"]
const marker = (key) => `@@ui-string:${key}@@`
const markerMap = Object.fromEntries(
  Object.keys(componentStrings).map((key) => [key, marker(key)]),
)
const toUiStrings = (source) => {
  const marked = toPersian(source, markerMap)
  if (marked === source) return source
  const read = (key) => `React.use(UiStringsContext)[${JSON.stringify(key)}]`
  let out = marked
    .replace(
      /([\w-]+)="@@ui-string:(.+?)@@"/g,
      (_, attr, key) => `${attr}={${read(key)}}`,
    )
    .replace(/"@@ui-string:(.+?)@@"/g, (_, key) => read(key))
    .replace(/@@ui-string:(.+?)@@/g, (_, key) => `{${read(key)}}`)
  const imports = []
  if (!/^import \* as React from "react"$/m.test(out))
    imports.push('import * as React from "react"')
  imports.push('import { UiStringsContext } from "@/lib/ui-strings"')
  // After the last import of the file's first import block.
  const lines = out.split('\n')
  let last = -1
  for (let i = 0; i < lines.length; i++) {
    if (/^import /.test(lines[i])) {
      let j = i
      while (!/from "[^"]+"$|^import "[^"]+"$/.test(lines[j])) j++
      last = j
      i = j
    } else if (last !== -1 && lines[i].trim() !== '') break
  }
  lines.splice(last + 1, 0, ...imports)
  out = lines.join('\n')
  return out
}
addDir(
  join(tmp, 'src', 'components', 'ui'),
  join(pkgDir, 'src', 'components', 'ui'),
  (source, file) =>
    toUiStrings(fixMergePropsRtl(toTailwindVariants(source, file))),
)
addDir(
  join(tmp, 'src', 'hooks'),
  join(pkgDir, 'src', 'hooks'),
  toTailwindVariants,
)
// The vega preset imports Inter; Bonyad's font is YekanBakh (theme.css), so the
// import goes, or every app would bundle seven unused Inter files.
const globalsCss = readFileSync(
  join(tmp, 'src', 'styles', 'globals.css'),
  'utf8',
)
const interImport = '@import "@fontsource-variable/inter";\n'
if (!globalsCss.includes(interImport))
  throw new Error('globals.css: Inter import not found; update the codemod')
// The `shadcn` package is a CLI: as a dependency it brings more than 200 packages for this one
// stylesheet, so the stylesheet is copied here instead.
const shadcnImport = '@import "shadcn/tailwind.css";\n'
if (!globalsCss.includes(shadcnImport))
  throw new Error('globals.css: shadcn import not found; update the codemod')
outputs.set(
  join(pkgDir, 'src', 'styles', 'globals.css'),
  globalsCss
    .replace(interImport, '')
    .replace(shadcnImport, '@import "./shadcn.css";\n'),
)
outputs.set(
  join(pkgDir, 'src', 'styles', 'shadcn.css'),
  `/* Generated: shadcn/tailwind.css from shadcn@${lock.shadcn} (MIT, https://github.com/shadcn-ui/ui). */\n${readFileSync(
    join(tmp, 'node_modules', 'shadcn', 'dist', 'tailwind.css'),
    'utf8',
  )}`,
)
// The examples are shown right to left, where "forward" is left: an arrow beside a
// text (`data-icon`) mirrors, as the components' own arrows do.
const mirrorArrows = (source) =>
  source
    // shadcn forgot `data-icon` on one of them.
    .replace(
      /(\{" "\}\s*<IconArrowRight)\s*\/>/g,
      '$1 data-icon="inline-end" />',
    )
    .replace(
      /<(IconArrow(?:Right|Left)) (data-icon="inline-(?:start|end)") \/>/g,
      '<$1 $2 className="rtl:rotate-180" />',
    )
// The borrowed Base UI examples use a few props that differ on UI SDK: drop `nativeButton`,
// pass string values to `Select`, `value` to `ComboboxChip`, and
// `onValueChange` to `InputOTP`.
const toUiSdkExample = (source) =>
  source
    .replace(/\n[ \t]*nativeButton=\{false\}/g, '')
    .replace(/ nativeButton=\{false\}/g, '')
    .replace(
      /(<Select\b[^>]*\bitems=\{(\w+)\}[^>]*\bdefaultValue=\{\2\[0\])\}/g,
      '$1.value}',
    )
    .replace(
      /<SelectItem key=\{(\w+)\.value\} value=\{\1\}>/g,
      '<SelectItem key={$1.value} value={$1.value}>',
    )
    .replace(
      /<ComboboxChip key=\{(\w+)\}(?!\s+value=)/g,
      '<ComboboxChip key={$1} value={$1}',
    )
    .replace(/<InputOTP\b[\s\S]*?>/g, (tag) =>
      tag.replace(/\bonChange=/, 'onValueChange='),
    )
// Examples (and their shared `example.tsx` wrapper) land outside components/ui:
// Persian in Storybook, English in the docs (which have their own wrapper).
// The patches in patches/examples are applied to the English source first, so one patch
// serves both, and its texts are translated like shadcn's own.
const examples = new Map() // docs path -> English source
for (const entry of readdirSync(join(tmp, 'src', 'components'), {
  withFileTypes: true,
})) {
  if (!entry.isFile()) continue
  const source = readFileSync(
    join(tmp, 'src', 'components', entry.name),
    'utf8',
  ).replace(/^"use client"\n+/, '')
  examples.set(
    join(docsExamplesDir, entry.name),
    toUiSdkExample(
      toUiImports(mirrorArrows(toTailwindVariants(source, entry.name))),
    ),
  )
}
applyPatches(examples, join(pkgDir, 'patches', 'examples'))
for (const [path, english] of examples) {
  outputs.set(
    join(examplesDir, basename(path)),
    toPersian(english, { ...componentStrings, ...exampleStrings }),
  )
  if (path.endsWith('-example.tsx')) outputs.set(path, english)
}

// One story per example: the example renders every variant of the component.
const titleCase = (name) =>
  name
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ')
for (const name of lock.components.filter(
  (c) => !lock.noExample?.includes(c),
)) {
  outputs.set(
    join(storiesDir, `${name}.stories.tsx`),
    `// Generated by packages/ui/scripts/sync-shadcn.mjs from shadcn's official example.
import type { Meta, StoryObj } from '@storybook/react-vite'

import Example from '../../examples/${name}-example'

const meta = {
  title: 'UI/${titleCase(name)}',
  component: Example,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Example>

export default meta

export const AllStates: StoryObj<typeof meta> = {}
`,
  )
}

// 5. Patches: unified diffs, applied to the generated content in the order of their names.
applyPatches(outputs, join(pkgDir, 'patches'))

// 5b. A file that calls a hook or creates a context is a client component. shadcn marks its own;
//     the strings codemod and the patches bring hooks to files it leaves unmarked, and without the
//     directive they fail in a React Server Component (Next.js App Router).
const usesHooks = (source) =>
  /\bReact\.(use[A-Z]?\w*|createContext)\b|(?<![.\w])use(?!Render\b)[A-Z]\w*\(/.test(
    source.replace(/^import [^;]*? from "[^"]+"$/gm, ''),
  )
for (const [path, content] of outputs) {
  const isPackageFile =
    path.startsWith(join(pkgDir, 'src')) && /\.tsx?$/.test(path)
  if (
    isPackageFile &&
    !/^["']use client["']/.test(content) &&
    usesHooks(content)
  )
    outputs.set(path, `"use client"\n\n${content}`)
}

// 6. Write, or compare.
const managedDirs = [
  join(pkgDir, 'src', 'components', 'ui'),
  join(pkgDir, 'src', 'hooks'),
  examplesDir,
  storiesDir,
  docsExamplesDir,
]
const existing = managedDirs.flatMap((dir) =>
  existsSync(dir) ? readdirSync(dir).map((name) => join(dir, name)) : [],
)
const problems = []
for (const [path, content] of outputs) {
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null
  if (current === content) continue
  if (check)
    problems.push(
      `${current === null ? 'missing' : 'differs'}: ${relative(repoDir, path)}`,
    )
  else {
    execFileSync('mkdir', ['-p', dirname(path)])
    writeFileSync(path, content)
  }
}
for (const path of existing) {
  if (outputs.has(path)) continue
  if (check)
    problems.push(`not generated by shadcn: ${relative(repoDir, path)}`)
  else rmSync(path)
}
if (!kept) rmSync(tmp, { recursive: true, force: true })

// A translation nobody uses any more (shadcn changed the text): drop or update it.
const unused = Object.keys({ ...componentStrings, ...exampleStrings }).filter(
  (key) => !usedKeys.has(key),
)
if (unused.length)
  console.warn(
    `i18n: ${unused.length} unused key(s), e.g. ${unused.slice(0, 5).join(' | ')}`,
  )

if (problems.length) {
  console.error(
    `Raw shadcn files differ from shadcn@${lock.shadcn}:\n  ${problems.join('\n  ')}\n` +
      'Run `pnpm shadcn:sync`, or add a patch in packages/ui/patches/ (see the spec, §3.3).',
  )
  process.exit(1)
}
console.log(
  check
    ? 'Raw shadcn files match the CLI output.'
    : `Synced ${outputs.size} files.`,
)
