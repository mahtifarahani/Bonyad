// Resolve aliases and make declaration imports explicit for NodeNext consumers.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Rewrite module specifiers without touching comments or unrelated strings. */
export function mapDeclarationSpecifiers(source, rewrite) {
  return source.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|\b(from\s+|(?:import|require)\s*\(\s*|import\s*|module\s+)(["'])([^"'\n]+)\2|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g,
    (match, prefix, quote, specifier) =>
      prefix ? `${prefix}${quote}${rewrite(specifier)}${quote}` : match,
  )
}

export const isRelativeSpecifier = (specifier) =>
  /^(?:\.\.?)(?:\/|$)/.test(specifier)

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile()

function resolveDeclarationSpecifier(file, dist, specifier) {
  const alias = specifier.startsWith('@/')
  if (!alias && (!isRelativeSpecifier(specifier) || extname(specifier)))
    return specifier

  const target = alias
    ? join(dist, specifier.slice(2))
    : resolve(dirname(file), specifier)
  let explicit = target
  if (!extname(specifier)) {
    if (isFile(`${target}.d.ts`)) explicit = `${target}.js`
    else if (isFile(join(target, 'index.d.ts')))
      explicit = join(target, 'index.js')
    else
      throw new Error(
        `${relative(dist, file)}: cannot resolve declaration specifier ${specifier}`,
      )
  }
  const path = relative(dirname(file), explicit).split(sep).join('/')
  return path.startsWith('../') ? path : `./${path}`
}

// Not `import.meta.main`: Node 22 has none, and the build would skip this without a word.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = resolve('dist')
  let changed = 0
  for (const file of walk(dist).filter((f) => f.endsWith('.d.ts'))) {
    const source = readFileSync(file, 'utf8')
    const fixed = mapDeclarationSpecifiers(source, (specifier) =>
      resolveDeclarationSpecifier(file, dist, specifier),
    )
    if (fixed !== source) {
      writeFileSync(file, fixed)
      changed++
    }
  }
  console.log(`fix-dts-aliases: rewrote ${changed} declaration files`)
}
