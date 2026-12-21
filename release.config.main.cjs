const shared = require('./release.config.shared.cjs')

module.exports = {
  branches: shared.branches,
  tagFormat: shared.tagFormat,
  plugins: [
    ...shared.analyzers,
    ['@semantic-release/changelog', { changelogFile: 'CHANGELOG.md' }],
    ...shared.npmPlugins,
    [
      '@semantic-release/git',
      {
        assets: [
          'CHANGELOG.md',
          ...shared.packageRoots.map((root) => `${root}/package.json`),
        ],
        message: shared.releaseMessage,
      },
    ],
  ],
}
