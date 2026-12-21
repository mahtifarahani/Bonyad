// Every published package (packages/* without "private": true) is released
// together with one version. Adding a package needs no change here.
const { readdirSync, readFileSync, existsSync } = require('node:fs')
const { join } = require('node:path')

const packageRoots = readdirSync(join(__dirname, 'packages'))
  .map((dir) => `packages/${dir}`)
  .filter((root) => {
    const file = join(__dirname, root, 'package.json')
    return existsSync(file) && !JSON.parse(readFileSync(file, 'utf8')).private
  })

const npmPlugins = packageRoots.map((pkgRoot) => [
  '@semantic-release/npm',
  { pkgRoot, npmPublish: false },
])

module.exports = {
  // Declare ALL workflow branches in every config (not just the one it runs on),
  // otherwise alpha tags from `development` corrupt main's "last release"
  // detection.
  branches: ['main', { name: 'development', prerelease: 'alpha' }],
  tagFormat: '${version}',
  packageRoots,
  npmPlugins,
  analyzers: [
    ['@semantic-release/commit-analyzer', { preset: 'conventionalcommits' }],
    [
      '@semantic-release/release-notes-generator',
      { preset: 'conventionalcommits' },
    ],
  ],
  releaseMessage:
    'chore(release): ${nextRelease.version}\n\n${nextRelease.notes}',
}
