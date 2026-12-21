// Builds package.json "exports" from the source tree: one subpath per file.
// "bonyad-source" points the monorepo's apps at src/, which is not published,
// so "publishConfig.exports" (what pnpm publish/pack ship) is the same map
// without it.
//
//   node scripts/check-exports.mjs           fail if package.json is out of date
//   node scripts/check-exports.mjs --write   update package.json
//
// Components from components/ui (raw shadcn) and components/bonyad (additions)
// share one flat namespace (`@bonyad/ui/<name>`), so a name may exist only once.
// After a build, every target file must exist in dist.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkgPath = join(pkgDir, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
const write = process.argv.includes('--write')

const list = (dir) =>
  existsSync(join(pkgDir, 'src', dir))
    ? readdirSync(join(pkgDir, 'src', dir))
        .filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\./.test(f))
        .sort()
    : []

const entry = (srcFile) => {
  const base = srcFile.replace(/\.tsx?$/, '')
  return {
    'bonyad-source': `./src/${srcFile}`,
    types: `./dist/${base}.d.ts`,
    import: `./dist/${base}.js`,
  }
}

const problems = []
const exportsMap = {
  './styles.css': {
    'bonyad-source': './src/styles/index.css',
    default: './dist/styles/index.css',
  },
  './theme.css': {
    'bonyad-source': './src/styles/theme.css',
    default: './dist/styles/theme.css',
  },
  './fonts/*': './dist/fonts/*',
}
const owners = new Map()
for (const dir of ['components/ui', 'components/bonyad']) {
  for (const file of list(dir)) {
    const name = file.replace(/\.tsx?$/, '')
    if (owners.has(name))
      problems.push(`"${name}" exists in ${owners.get(name)} and ${dir}`)
    owners.set(name, dir)
    exportsMap[`./${name}`] = entry(`${dir}/${file}`)
  }
}
for (const dir of ['hooks', 'lib']) {
  for (const file of list(dir))
    exportsMap[`./${dir}/${file.replace(/\.tsx?$/, '')}`] = entry(
      `${dir}/${file}`,
    )
}
exportsMap['./configs/*'] = './configs/*'
// AI knowledge, built by tooling/knowledge (see AGENTS.md and skills/ for the rest).
exportsMap['./llms.txt'] = './dist/llms.txt'
exportsMap['./llms-full.txt'] = './dist/llms-full.txt'
exportsMap['./knowledge.json'] = './dist/knowledge.json'
exportsMap['./docs/*'] = './dist/docs/*'
exportsMap['./package.json'] = './package.json'

const withoutSource = (target) =>
  typeof target === 'string'
    ? target
    : Object.fromEntries(
        Object.entries(target).filter(([key]) => key !== 'bonyad-source'),
      )
const publishedExports = Object.fromEntries(
  Object.entries(exportsMap).map(([subpath, target]) => [
    subpath,
    withoutSource(target),
  ]),
)
const publishConfig = {
  ...pkg.publishConfig,
  access: 'public',
  exports: publishedExports,
}

if (write) {
  pkg.exports = exportsMap
  pkg.publishConfig = publishConfig
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
  // Keep the file in the repo's format (oxfmt also sorts package.json keys).
  execFileSync(join(pkgDir, '../../node_modules/.bin/oxfmt'), [pkgPath])
} else if (JSON.stringify(pkg.exports) !== JSON.stringify(exportsMap)) {
  problems.push(
    'package.json "exports" is out of date: run `node scripts/check-exports.mjs --write`',
  )
} else if (
  JSON.stringify(pkg.publishConfig) !== JSON.stringify(publishConfig)
) {
  problems.push(
    'package.json "publishConfig" is out of date: run `node scripts/check-exports.mjs --write`',
  )
}
if (JSON.stringify(publishedExports).includes('./src/'))
  problems.push(
    'publishConfig.exports points into ./src/, which is not published',
  )

// After a build, every published target must exist.
if (!write && existsSync(join(pkgDir, 'dist'))) {
  for (const [subpath, target] of Object.entries(exportsMap)) {
    const files =
      typeof target === 'string'
        ? [target]
        : [target.types, target.import, target.default]
    for (const file of files.filter(Boolean)) {
      if (
        file.includes('*') ||
        file.startsWith('./src/') ||
        file.startsWith('./configs/')
      )
        continue
      if (file === './package.json') continue
      if (!existsSync(join(pkgDir, file)))
        problems.push(`${subpath}: missing ${file}`)
    }
  }
}

if (problems.length) {
  console.error(`check-exports:\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log(
  `check-exports: ${Object.keys(exportsMap).length} subpaths OK${write ? ' (written)' : ''}`,
)
